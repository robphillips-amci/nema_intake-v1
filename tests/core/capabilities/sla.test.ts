import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  createSlaHandler,
  slaCapableContract,
  isSlaPaused,
  isSlaBreached,
  getSlaRemainingMinutes,
} from '../../../src/core/capabilities/sla.js';
import type { ExecutionContext } from '../../../src/core/schema/capability.js';

describe('SLA Capability', () => {
  function createTestContext(
    record: Record<string, unknown>,
    config: Record<string, unknown> = {},
    user?: { id: string; roles: string[] }
  ): ExecutionContext {
    return {
      recordId: 'test-record-1',
      entityName: 'TestEntity',
      namespace: 'test',
      record,
      user,
      timestamp: new Date(),
      event: 'create',
      config,
    };
  }

  describe('contract', () => {
    it('has correct name and version', () => {
      expect(slaCapableContract.name).toBe('sla');
      expect(slaCapableContract.version).toBe('1.0.0');
    });

    it('provides SLA fields', () => {
      const fieldNames = slaCapableContract.provides.fields.map((f) => f.name);
      expect(fieldNames).toContain('sla_target');
      expect(fieldNames).toContain('sla_breached');
      expect(fieldNames).toContain('sla_paused');
      expect(fieldNames).toContain('sla_target_minutes');
    });

    it('provides SLA actions', () => {
      expect(slaCapableContract.provides.actions).toContain('pause_sla');
      expect(slaCapableContract.provides.actions).toContain('resume_sla');
      expect(slaCapableContract.provides.actions).toContain('check_sla');
      expect(slaCapableContract.provides.actions).toContain('extend_sla');
    });

    it('declares conflict with approval', () => {
      const interactionCaps = slaCapableContract.interactions?.map((i) => i.capability);
      expect(interactionCaps).toContain('approval');
    });
  });

  describe('onRecordCreate', () => {
    it('sets SLA target based on fixed target_minutes', () => {
      const handler = createSlaHandler();
      const now = new Date();
      const context = createTestContext(
        { state: 'draft' },
        { target_minutes: 60 }
      );

      const result = handler.onRecordCreate!(context);

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_target_minutes).toBe(60);
      expect(result.modifications?.sla_breached).toBe(false);
      expect(result.modifications?.sla_paused).toBe(false);

      const target = result.modifications?.sla_target as Date;
      // Target should be ~60 minutes from now
      const diffMinutes = (target.getTime() - now.getTime()) / 60000;
      expect(diffMinutes).toBeGreaterThan(59);
      expect(diffMinutes).toBeLessThan(61);
    });

    it('sets SLA target based on field value', () => {
      const handler = createSlaHandler();
      const context = createTestContext(
        { state: 'draft', urgency: 'immediate' },
        {
          target_minutes: { immediate: 30, urgent: 120, routine: 480 },
          target_field: 'urgency',
        }
      );

      const result = handler.onRecordCreate!(context);

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_target_minutes).toBe(30);
    });

    it('uses default target when field value not found', () => {
      const handler = createSlaHandler();
      const context = createTestContext(
        { state: 'draft', urgency: 'unknown' },
        {
          target_minutes: { immediate: 30, default: 240 },
          target_field: 'urgency',
        }
      );

      const result = handler.onRecordCreate!(context);

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_target_minutes).toBe(240);
    });

    it('starts paused if initial state is in pause_on_states', () => {
      const handler = createSlaHandler();
      const context = createTestContext(
        { state: 'pending_approval' },
        { target_minutes: 60, pause_on_states: ['pending_approval'] }
      );

      const result = handler.onRecordCreate!(context);

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_paused).toBe(true);
      expect(result.modifications?.sla_paused_at).toBeInstanceOf(Date);
    });
  });

  describe('onStateChange', () => {
    it('pauses SLA when entering a pause state', () => {
      const handler = createSlaHandler();
      const context = createTestContext(
        {
          state: 'submitted',
          sla_paused: false,
          sla_target: new Date(Date.now() + 60 * 60000),
        },
        { target_minutes: 60, pause_on_states: ['on_hold'] }
      );

      const result = handler.onStateChange!(context, 'submitted', 'on_hold');

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_paused).toBe(true);
      expect(result.modifications?.sla_paused_at).toBeInstanceOf(Date);
    });

    it('resumes SLA when leaving a pause state', () => {
      const pausedAt = new Date(Date.now() - 10 * 60000); // 10 minutes ago
      const originalTarget = new Date(Date.now() + 50 * 60000);

      const handler = createSlaHandler();
      const context = createTestContext(
        {
          state: 'on_hold',
          sla_paused: true,
          sla_paused_at: pausedAt,
          sla_paused_duration_ms: 0,
          sla_target: originalTarget,
        },
        { target_minutes: 60, pause_on_states: ['on_hold'] }
      );

      const result = handler.onStateChange!(context, 'on_hold', 'submitted');

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_paused).toBe(false);
      expect(result.modifications?.sla_paused_at).toBe(null);

      // Target should be extended by ~10 minutes
      const newTarget = result.modifications?.sla_target as Date;
      const extension = newTarget.getTime() - originalTarget.getTime();
      expect(extension).toBeGreaterThan(9 * 60000);
      expect(extension).toBeLessThan(11 * 60000);
    });

    it('stops timer when entering a complete state', () => {
      const handler = createSlaHandler();
      const context = createTestContext(
        {
          state: 'in_progress',
          sla_paused: false,
          sla_breached: false,
        },
        { target_minutes: 60, complete_on_states: ['fulfilled'] }
      );

      const result = handler.onStateChange!(context, 'in_progress', 'fulfilled');

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_paused).toBe(true);
    });
  });

  describe('executeAction - pause_sla', () => {
    it('pauses the SLA timer', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({
        sla_paused: false,
        sla_breached: false,
      });

      const result = await handler.executeAction!(context, 'pause_sla', {});

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_paused).toBe(true);
      expect(result.modifications?.sla_paused_at).toBeInstanceOf(Date);
    });

    it('fails if already paused', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({ sla_paused: true });

      const result = await handler.executeAction!(context, 'pause_sla', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('already paused');
    });

    it('fails if already breached', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({ sla_paused: false, sla_breached: true });

      const result = await handler.executeAction!(context, 'pause_sla', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('already breached');
    });
  });

  describe('executeAction - resume_sla', () => {
    it('resumes the SLA timer and extends target', async () => {
      const pausedAt = new Date(Date.now() - 5 * 60000); // 5 minutes ago
      const originalTarget = new Date(Date.now() + 55 * 60000);

      const handler = createSlaHandler();
      const context = createTestContext({
        sla_paused: true,
        sla_paused_at: pausedAt,
        sla_paused_duration_ms: 0,
        sla_target: originalTarget,
      });

      const result = await handler.executeAction!(context, 'resume_sla', {});

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_paused).toBe(false);
      expect(result.modifications?.sla_paused_at).toBe(null);

      // Target should be extended
      const newTarget = result.modifications?.sla_target as Date;
      expect(newTarget.getTime()).toBeGreaterThan(originalTarget.getTime());
    });

    it('fails if not paused', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({ sla_paused: false });

      const result = await handler.executeAction!(context, 'resume_sla', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('not paused');
    });
  });

  describe('executeAction - check_sla', () => {
    it('returns on_track status when not breached', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({
        sla_paused: false,
        sla_breached: false,
        sla_target: new Date(Date.now() + 30 * 60000), // 30 minutes from now
      });

      const result = await handler.executeAction!(context, 'check_sla', {});

      expect(result.success).toBe(true);
      const actionResult = result.modifications?._actionResult as any;
      expect(actionResult.status).toBe('on_track');
      expect(actionResult.remaining_minutes).toBeGreaterThan(25);
    });

    it('detects breach when target has passed', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({
        sla_paused: false,
        sla_breached: false,
        sla_target: new Date(Date.now() - 5 * 60000), // 5 minutes ago
      });

      const result = await handler.executeAction!(context, 'check_sla', {});

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_breached).toBe(true);
      expect(result.modifications?.sla_breached_at).toBeInstanceOf(Date);

      const actionResult = result.modifications?._actionResult as any;
      expect(actionResult.status).toBe('just_breached');
    });

    it('returns breached status when already breached', async () => {
      const handler = createSlaHandler();
      const breachedAt = new Date(Date.now() - 10 * 60000);
      const context = createTestContext({
        sla_breached: true,
        sla_breached_at: breachedAt,
      });

      const result = await handler.executeAction!(context, 'check_sla', {});

      expect(result.success).toBe(true);
      const actionResult = result.modifications?._actionResult as any;
      expect(actionResult.status).toBe('breached');
    });

    it('returns paused status when paused', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({
        sla_paused: true,
        sla_paused_at: new Date(),
        sla_breached: false,
      });

      const result = await handler.executeAction!(context, 'check_sla', {});

      expect(result.success).toBe(true);
      const actionResult = result.modifications?._actionResult as any;
      expect(actionResult.status).toBe('paused');
    });
  });

  describe('executeAction - extend_sla', () => {
    it('extends the SLA target', async () => {
      const originalTarget = new Date(Date.now() + 30 * 60000);
      const handler = createSlaHandler();
      const context = createTestContext({
        sla_target: originalTarget,
        sla_breached: false,
      });

      const result = await handler.executeAction!(context, 'extend_sla', {
        minutes: 15,
      });

      expect(result.success).toBe(true);
      const newTarget = result.modifications?.sla_target as Date;
      const extension = newTarget.getTime() - originalTarget.getTime();
      expect(extension).toBe(15 * 60000);
    });

    it('can un-breach if new target is in future', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({
        sla_target: new Date(Date.now() - 10 * 60000), // 10 minutes ago
        sla_breached: true,
      });

      const result = await handler.executeAction!(context, 'extend_sla', {
        minutes: 30,
      });

      expect(result.success).toBe(true);
      expect(result.modifications?.sla_breached).toBe(false);
    });

    it('fails without minutes parameter', async () => {
      const handler = createSlaHandler();
      const context = createTestContext({ sla_target: new Date() });

      const result = await handler.executeAction!(context, 'extend_sla', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('positive number');
    });
  });

  describe('helper functions', () => {
    it('isSlaPaused returns correct value', () => {
      expect(isSlaPaused({ sla_paused: true })).toBe(true);
      expect(isSlaPaused({ sla_paused: false })).toBe(false);
      expect(isSlaPaused({})).toBe(false);
    });

    it('isSlaBreached returns correct value', () => {
      expect(isSlaBreached({ sla_breached: true })).toBe(true);
      expect(isSlaBreached({ sla_breached: false })).toBe(false);
      expect(isSlaBreached({})).toBe(false);
    });

    it('getSlaRemainingMinutes calculates correctly', () => {
      const target = new Date(Date.now() + 30 * 60000);
      const remaining = getSlaRemainingMinutes({ sla_target: target, sla_paused: false });
      expect(remaining).toBeGreaterThan(28);
      expect(remaining).toBeLessThan(31);
    });

    it('getSlaRemainingMinutes returns null without target', () => {
      expect(getSlaRemainingMinutes({})).toBe(null);
    });
  });
});
