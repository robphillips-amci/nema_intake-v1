import { describe, it, expect, beforeEach } from 'vitest';
import {
  createApprovalHandler,
  approvalCapableContract,
  isApprovalPending,
  isApproved,
} from '../../../src/core/capabilities/approval.js';
import type { ExecutionContext } from '../../../src/core/schema/capability.js';

describe('Approval Capability', () => {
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
      expect(approvalCapableContract.name).toBe('approval');
      expect(approvalCapableContract.version).toBe('1.0.0');
    });

    it('provides approval fields', () => {
      const fieldNames = approvalCapableContract.provides.fields.map((f) => f.name);
      expect(fieldNames).toContain('approval_state');
      expect(fieldNames).toContain('approved_by');
      expect(fieldNames).toContain('approved_at');
      expect(fieldNames).toContain('approval_requested_at');
    });

    it('provides approve, reject, request_approval actions', () => {
      expect(approvalCapableContract.provides.actions).toContain('approve');
      expect(approvalCapableContract.provides.actions).toContain('reject');
      expect(approvalCapableContract.provides.actions).toContain('request_approval');
    });

    it('declares conflicts with escalation and SLA', () => {
      const interactionCaps = approvalCapableContract.interactions?.map((i) => i.capability);
      expect(interactionCaps).toContain('escalation');
      expect(interactionCaps).toContain('sla');
    });
  });

  describe('onRecordCreate', () => {
    it('initializes approval fields to null', () => {
      const handler = createApprovalHandler();
      const context = createTestContext({ title: 'Test' });

      const result = handler.onRecordCreate!(context);

      expect(result.success).toBe(true);
      expect(result.modifications?.approval_state).toBe(null);
      expect(result.modifications?.approved_by).toBe(null);
      expect(result.modifications?.approved_at).toBe(null);
    });

    it('auto-requests approval if configured for initial state', () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { title: 'Test', state: 'submitted' },
        { auto_request_on_transition_to: ['submitted'] },
        { id: 'user-1', roles: [] }
      );

      const result = handler.onRecordCreate!(context);

      expect(result.success).toBe(true);
      expect(result.modifications?.approval_state).toBe('pending');
      expect(result.modifications?.approval_requested_by).toBe('user-1');
    });
  });

  describe('onStateChange', () => {
    it('blocks transition to protected state without approval', () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { state: 'submitted', approval_state: null },
        { blocks_transitions_to: ['assigned'] }
      );

      const result = handler.onStateChange!(context, 'submitted', 'assigned');

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('requires approval');
    });

    it('allows transition to protected state when approved', () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { state: 'submitted', approval_state: 'approved' },
        { blocks_transitions_to: ['assigned'] }
      );

      const result = handler.onStateChange!(context, 'submitted', 'assigned');

      expect(result.success).toBe(true);
      // Should reset approval state for next time
      expect(result.modifications?.approval_state).toBe(null);
    });

    it('blocks transition when approval was rejected', () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { state: 'submitted', approval_state: 'rejected' },
        { blocks_transitions_to: ['assigned'] }
      );

      const result = handler.onStateChange!(context, 'submitted', 'assigned');

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('rejected');
    });

    it('allows transition to non-protected state', () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { state: 'draft', approval_state: null },
        { blocks_transitions_to: ['assigned'] }
      );

      const result = handler.onStateChange!(context, 'draft', 'submitted');

      expect(result.success).toBe(true);
    });

    it('auto-requests approval when entering configured state', () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { state: 'submitted' },
        { auto_request_on_transition_to: ['pending_approval'] },
        { id: 'user-1', roles: [] }
      );

      const result = handler.onStateChange!(context, 'submitted', 'pending_approval');

      expect(result.success).toBe(true);
      expect(result.modifications?.approval_state).toBe('pending');
    });
  });

  describe('executeAction - request_approval', () => {
    it('sets approval state to pending', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { approval_state: null },
        {},
        { id: 'user-1', roles: [] }
      );

      const result = await handler.executeAction!(context, 'request_approval', {});

      expect(result.success).toBe(true);
      expect(result.modifications?.approval_state).toBe('pending');
      expect(result.modifications?.approval_requested_by).toBe('user-1');
    });

    it('fails if approval is already pending', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext({ approval_state: 'pending' });

      const result = await handler.executeAction!(context, 'request_approval', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('already pending');
    });
  });

  describe('executeAction - approve', () => {
    it('sets approval state to approved', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { approval_state: 'pending' },
        {},
        { id: 'manager-1', roles: ['manager'] }
      );

      const result = await handler.executeAction!(context, 'approve', {});

      expect(result.success).toBe(true);
      expect(result.modifications?.approval_state).toBe('approved');
      expect(result.modifications?.approved_by).toBe('manager-1');
      expect(result.modifications?.approved_at).toBeInstanceOf(Date);
    });

    it('fails if approval is not pending', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext({ approval_state: null });

      const result = await handler.executeAction!(context, 'approve', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('expected \'pending\'');
    });

    it('validates approver role if configured', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { approval_state: 'pending' },
        { approver_roles: ['manager', 'admin'] },
        { id: 'user-1', roles: ['viewer'] }
      );

      const result = await handler.executeAction!(context, 'approve', {});

      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain('required approver role');
    });

    it('allows approval with correct role', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { approval_state: 'pending' },
        { approver_roles: ['manager', 'admin'] },
        { id: 'manager-1', roles: ['manager'] }
      );

      const result = await handler.executeAction!(context, 'approve', {});

      expect(result.success).toBe(true);
    });
  });

  describe('executeAction - reject', () => {
    it('sets approval state to rejected with reason', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { approval_state: 'pending' },
        {},
        { id: 'manager-1', roles: ['manager'] }
      );

      const result = await handler.executeAction!(context, 'reject', {
        reason: 'Budget exceeded',
      });

      expect(result.success).toBe(true);
      expect(result.modifications?.approval_state).toBe('rejected');
      expect(result.modifications?.rejection_reason).toBe('Budget exceeded');
    });

    it('provides default reason if not specified', async () => {
      const handler = createApprovalHandler();
      const context = createTestContext(
        { approval_state: 'pending' },
        {},
        { id: 'manager-1', roles: ['manager'] }
      );

      const result = await handler.executeAction!(context, 'reject', {});

      expect(result.success).toBe(true);
      expect(result.modifications?.rejection_reason).toBe('No reason provided');
    });
  });

  describe('helper functions', () => {
    it('isApprovalPending returns true when pending', () => {
      expect(isApprovalPending({ approval_state: 'pending' })).toBe(true);
      expect(isApprovalPending({ approval_state: 'approved' })).toBe(false);
      expect(isApprovalPending({ approval_state: null })).toBe(false);
    });

    it('isApproved returns true when approved', () => {
      expect(isApproved({ approval_state: 'approved' })).toBe(true);
      expect(isApproved({ approval_state: 'pending' })).toBe(false);
      expect(isApproved({ approval_state: null })).toBe(false);
    });
  });
});
