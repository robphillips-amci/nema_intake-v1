import { describe, it, expect, beforeEach } from 'vitest';
import { evaluateCapabilities, isCapabilityActive, getCapabilityConfig } from '../../../src/core/engine/evaluator.js';
import { evaluateCondition, evaluateConditions } from '../../../src/core/engine/condition-evaluator.js';
import { registerCapability, clearCapabilities } from '../../../src/core/capabilities/registry.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';
import type { CapabilityHandler } from '../../../src/core/schema/capability.js';

// Mock capability handlers for testing
const mockAuditable: CapabilityHandler = {
  contract: {
    name: 'audit',
    version: '1.0.0',
    description: 'Mock auditable',
    requires: { fields: [] },
    provides: { fields: [], behaviors: [], actions: [] },
  },
};

const mockAssignable: CapabilityHandler = {
  contract: {
    name: 'assignment',
    version: '1.0.0',
    description: 'Mock assignable',
    requires: { fields: [] },
    provides: { fields: [], behaviors: [], actions: [] },
  },
};

const mockEscalation: CapabilityHandler = {
  contract: {
    name: 'escalation',
    version: '1.0.0',
    description: 'Mock escalation',
    requires: { fields: [] },
    provides: { fields: [], behaviors: [], actions: [] },
  },
};

describe('Condition Evaluator', () => {
  describe('evaluateCondition', () => {
    it('evaluates == operator', () => {
      const result = evaluateCondition(
        { field: 'status', operator: '==', value: 'active' },
        { status: 'active' }
      );
      expect(result.result).toBe(true);

      const result2 = evaluateCondition(
        { field: 'status', operator: '==', value: 'active' },
        { status: 'inactive' }
      );
      expect(result2.result).toBe(false);
    });

    it('evaluates != operator', () => {
      const result = evaluateCondition(
        { field: 'status', operator: '!=', value: 'deleted' },
        { status: 'active' }
      );
      expect(result.result).toBe(true);
    });

    it('evaluates numeric operators', () => {
      const data = { priority: 5 };

      expect(evaluateCondition({ field: 'priority', operator: '>', value: 3 }, data).result).toBe(true);
      expect(evaluateCondition({ field: 'priority', operator: '<', value: 10 }, data).result).toBe(true);
      expect(evaluateCondition({ field: 'priority', operator: '>=', value: 5 }, data).result).toBe(true);
      expect(evaluateCondition({ field: 'priority', operator: '<=', value: 5 }, data).result).toBe(true);
      expect(evaluateCondition({ field: 'priority', operator: '>', value: 5 }, data).result).toBe(false);
    });

    it('evaluates in operator', () => {
      const result = evaluateCondition(
        { field: 'status', operator: 'in', values: ['active', 'pending'] },
        { status: 'active' }
      );
      expect(result.result).toBe(true);

      const result2 = evaluateCondition(
        { field: 'status', operator: 'in', values: ['active', 'pending'] },
        { status: 'closed' }
      );
      expect(result2.result).toBe(false);
    });

    it('evaluates not_in operator', () => {
      const result = evaluateCondition(
        { field: 'status', operator: 'not_in', values: ['deleted', 'archived'] },
        { status: 'active' }
      );
      expect(result.result).toBe(true);
    });

    it('evaluates is_null operator', () => {
      expect(evaluateCondition(
        { field: 'assigned_to', operator: 'is_null' },
        { assigned_to: null }
      ).result).toBe(true);

      expect(evaluateCondition(
        { field: 'assigned_to', operator: 'is_null' },
        {}
      ).result).toBe(true);

      expect(evaluateCondition(
        { field: 'assigned_to', operator: 'is_null' },
        { assigned_to: 'user-1' }
      ).result).toBe(false);
    });

    it('evaluates is_not_null operator', () => {
      expect(evaluateCondition(
        { field: 'assigned_to', operator: 'is_not_null' },
        { assigned_to: 'user-1' }
      ).result).toBe(true);

      expect(evaluateCondition(
        { field: 'assigned_to', operator: 'is_not_null' },
        { assigned_to: null }
      ).result).toBe(false);
    });

    it('includes expression in evaluation', () => {
      const result = evaluateCondition(
        { field: 'urgency', operator: '==', value: 'immediate' },
        { urgency: 'immediate' }
      );
      expect(result.evaluation.expression).toContain('urgency');
      expect(result.evaluation.expression).toContain('==');
    });

    it('includes field values in evaluation', () => {
      const result = evaluateCondition(
        { field: 'urgency', operator: '==', value: 'immediate' },
        { urgency: 'routine' }
      );
      expect(result.evaluation.values.urgency).toBe('routine');
    });
  });

  describe('evaluateConditions', () => {
    it('returns true for empty conditions', () => {
      const result = evaluateConditions([], {});
      expect(result.result).toBe(true);
    });

    it('ANDs multiple conditions', () => {
      const conditions = [
        { field: 'status', operator: '==' as const, value: 'active' },
        { field: 'priority', operator: '>' as const, value: 3 },
      ];

      const result = evaluateConditions(conditions, { status: 'active', priority: 5 });
      expect(result.result).toBe(true);

      const result2 = evaluateConditions(conditions, { status: 'active', priority: 1 });
      expect(result2.result).toBe(false);
    });
  });
});

describe('Capability Evaluator', () => {
  const manifest: EntityManifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'] },
    ],
    capabilities: [
      { capability: 'audit', binding: 'always' },
      { capability: 'assignment', binding: 'always' },
      {
        capability: 'escalation',
        binding: 'conditional',
        when: { field: 'urgency', operator: '==', value: 'immediate' },
        config: { threshold_minutes: 15 },
      },
    ],
  };

  beforeEach(() => {
    clearCapabilities();
    registerCapability(mockAuditable);
    registerCapability(mockAssignable);
    registerCapability(mockEscalation);
  });

  describe('evaluateCapabilities', () => {
    it('activates always-on capabilities', () => {
      const result = evaluateCapabilities({
        manifest,
        recordData: { urgency: 'routine' },
      });

      expect(result.activeCapabilities).toContain('audit');
      expect(result.activeCapabilities).toContain('assignment');
    });

    it('skips conditional capability when condition not met', () => {
      const result = evaluateCapabilities({
        manifest,
        recordData: { urgency: 'routine' },
      });

      expect(result.activeCapabilities).not.toContain('escalation');
      expect(result.skippedCapabilities).toContainEqual(
        expect.objectContaining({
          name: 'escalation',
          reason: expect.stringContaining('condition not met'),
        })
      );
    });

    it('activates conditional capability when condition met', () => {
      const result = evaluateCapabilities({
        manifest,
        recordData: { urgency: 'immediate' },
      });

      expect(result.activeCapabilities).toContain('escalation');
    });

    it('generates trace entries for all evaluations', () => {
      const result = evaluateCapabilities({
        manifest,
        recordData: { urgency: 'immediate' },
      });

      expect(result.trace).toHaveLength(3);

      const escalationTrace = result.trace.find((t) => t.capability === 'escalation');
      expect(escalationTrace).toMatchObject({
        type: 'capability_activated',
        condition: {
          expression: expect.stringContaining('urgency'),
          result: true,
        },
      });
    });

    it('handles never binding', () => {
      const manifestWithNever: EntityManifest = {
        ...manifest,
        capabilities: [
          { capability: 'audit', binding: 'never' },
        ],
      };

      const result = evaluateCapabilities({
        manifest: manifestWithNever,
        recordData: {},
      });

      expect(result.activeCapabilities).not.toContain('audit');
      expect(result.skippedCapabilities).toContainEqual(
        expect.objectContaining({
          name: 'audit',
          reason: 'binding is never',
        })
      );
    });

    it('warns about unregistered capabilities', () => {
      const manifestWithUnknown: EntityManifest = {
        ...manifest,
        capabilities: [
          { capability: 'unknown_capability', binding: 'always' },
        ],
      };

      const result = evaluateCapabilities({
        manifest: manifestWithUnknown,
        recordData: {},
      });

      expect(result.warnings).toContainEqual(
        expect.stringContaining('not registered')
      );
    });
  });

  describe('isCapabilityActive', () => {
    it('returns true for active capability', () => {
      expect(isCapabilityActive(manifest, { urgency: 'immediate' }, 'escalation')).toBe(true);
    });

    it('returns false for inactive capability', () => {
      expect(isCapabilityActive(manifest, { urgency: 'routine' }, 'escalation')).toBe(false);
    });

    it('returns false for unknown capability', () => {
      expect(isCapabilityActive(manifest, {}, 'nonexistent')).toBe(false);
    });
  });

  describe('getCapabilityConfig', () => {
    it('returns config for active capability', () => {
      const config = getCapabilityConfig(manifest, { urgency: 'immediate' }, 'escalation');
      expect(config).toEqual({ threshold_minutes: 15 });
    });

    it('returns null for inactive capability', () => {
      const config = getCapabilityConfig(manifest, { urgency: 'routine' }, 'escalation');
      expect(config).toBeNull();
    });

    it('returns empty object for capability without config', () => {
      const config = getCapabilityConfig(manifest, {}, 'audit');
      expect(config).toEqual({});
    });
  });
});
