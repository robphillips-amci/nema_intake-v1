import { describe, it, expect, beforeEach } from 'vitest';
import {
  assignableContract,
  createAssignableHandler,
} from '../../../src/core/capabilities/assignable.js';
import type { ExecutionContext, FieldChange } from '../../../src/core/schema/capability.js';

describe('Assignable Capability', () => {
  describe('Contract', () => {
    it('has correct name and version', () => {
      expect(assignableContract.name).toBe('assignment');
      expect(assignableContract.version).toBe('1.0.0');
    });

    it('requires no fields', () => {
      expect(assignableContract.requires.fields).toHaveLength(0);
    });

    it('provides assignment fields', () => {
      const fieldNames = assignableContract.provides.fields.map((f) => f.name);
      expect(fieldNames).toContain('assigned_to');
      expect(fieldNames).toContain('assigned_at');
      expect(fieldNames).toContain('assigned_by');
      expect(fieldNames).toContain('assignment_history');
    });

    it('provides assign and unassign actions', () => {
      expect(assignableContract.provides.actions).toContain('assign');
      expect(assignableContract.provides.actions).toContain('unassign');
      expect(assignableContract.provides.actions).toContain('get_assignment_history');
    });

    it('enhances auditable capability', () => {
      const interaction = assignableContract.interactions?.find(
        (i) => i.capability === 'audit'
      );
      expect(interaction).toBeDefined();
      expect(interaction?.type).toBe('enhances');
    });
  });

  describe('Handler', () => {
    let handler: ReturnType<typeof createAssignableHandler>;
    let baseContext: ExecutionContext;

    beforeEach(() => {
      handler = createAssignableHandler();
      baseContext = {
        recordId: 'test-record-123',
        entityName: 'TestEntity',
        namespace: 'test',
        record: { title: 'Test' },
        user: { id: 'user-456', roles: ['admin'] },
        timestamp: new Date(),
        event: 'create',
        config: {},
      };
    });

    describe('onRecordCreate', () => {
      it('initializes empty assignment when no assigned_to', () => {
        const result = handler.onRecordCreate!(baseContext);

        expect(result.success).toBe(true);
        expect(result.modifications?.assigned_to).toBeNull();
        expect(result.modifications?.assigned_at).toBeNull();
        expect(result.modifications?.assigned_by).toBeNull();
        expect(result.modifications?.assignment_history).toBe('[]');
      });

      it('records initial assignment when assigned_to is set', () => {
        const contextWithAssignment = {
          ...baseContext,
          record: { ...baseContext.record, assigned_to: 'assigned-user-1' },
        };

        const result = handler.onRecordCreate!(contextWithAssignment);

        expect(result.success).toBe(true);
        expect(result.modifications?.assigned_at).toBeInstanceOf(Date);
        expect(result.modifications?.assigned_by).toBe('user-456');

        const history = JSON.parse(result.modifications?.assignment_history as string);
        expect(history).toHaveLength(1);
        expect(history[0].assignedTo).toBe('assigned-user-1');
        expect(history[0].action).toBe('assigned');
      });
    });

    describe('onRecordUpdate', () => {
      it('does nothing when assigned_to is not changed', () => {
        const changes: FieldChange[] = [
          { field: 'title', oldValue: 'Old', newValue: 'New' },
        ];

        const result = handler.onRecordUpdate!(baseContext, changes);

        expect(result.success).toBe(true);
        expect(result.modifications).toBeUndefined();
      });

      it('tracks assignment when assigned_to changes from null', () => {
        const contextWithHistory = {
          ...baseContext,
          previousRecord: { assignment_history: '[]' },
        };
        const changes: FieldChange[] = [
          { field: 'assigned_to', oldValue: null, newValue: 'new-user' },
        ];

        const result = handler.onRecordUpdate!(contextWithHistory, changes);

        expect(result.success).toBe(true);
        expect(result.modifications?.assigned_at).toBeInstanceOf(Date);
        expect(result.modifications?.assigned_by).toBe('user-456');

        const history = JSON.parse(result.modifications?.assignment_history as string);
        expect(history).toHaveLength(1);
        expect(history[0].action).toBe('assigned');
      });

      it('tracks unassignment when assigned_to changes to null', () => {
        const contextWithHistory = {
          ...baseContext,
          previousRecord: {
            assignment_history: JSON.stringify([
              { assignedTo: 'old-user', assignedBy: 'admin', assignedAt: new Date().toISOString(), action: 'assigned' },
            ]),
          },
        };
        const changes: FieldChange[] = [
          { field: 'assigned_to', oldValue: 'old-user', newValue: null },
        ];

        const result = handler.onRecordUpdate!(contextWithHistory, changes);

        expect(result.success).toBe(true);
        expect(result.modifications?.assigned_at).toBeNull();
        expect(result.modifications?.assigned_by).toBeNull();

        const history = JSON.parse(result.modifications?.assignment_history as string);
        expect(history).toHaveLength(2);
        expect(history[1].action).toBe('unassigned');
      });

      it('tracks reassignment when assigned_to changes to different user', () => {
        const contextWithHistory = {
          ...baseContext,
          previousRecord: {
            assignment_history: JSON.stringify([
              { assignedTo: 'old-user', assignedBy: 'admin', assignedAt: new Date().toISOString(), action: 'assigned' },
            ]),
          },
        };
        const changes: FieldChange[] = [
          { field: 'assigned_to', oldValue: 'old-user', newValue: 'new-user' },
        ];

        const result = handler.onRecordUpdate!(contextWithHistory, changes);

        expect(result.success).toBe(true);

        const history = JSON.parse(result.modifications?.assignment_history as string);
        expect(history).toHaveLength(2);
        expect(history[1].action).toBe('reassigned');
        expect(history[1].assignedTo).toBe('new-user');
      });
    });

    describe('onStateChange', () => {
      it('allows state change without assignment requirement', () => {
        const result = handler.onStateChange!(baseContext, 'draft', 'submitted');
        expect(result.success).toBe(true);
      });

      it('blocks state change when assignment required but missing', () => {
        const contextWithConfig = {
          ...baseContext,
          record: { ...baseContext.record, assigned_to: null },
          config: { require_assignment_for_states: ['in_progress'] },
        };

        const result = handler.onStateChange!(contextWithConfig, 'assigned', 'in_progress');

        expect(result.success).toBe(false);
        expect(result.errors).toContain("Cannot transition to 'in_progress' without an assignment");
      });

      it('allows state change when assignment required and present', () => {
        const contextWithConfig = {
          ...baseContext,
          record: { ...baseContext.record, assigned_to: 'some-user' },
          config: { require_assignment_for_states: ['in_progress'] },
        };

        const result = handler.onStateChange!(contextWithConfig, 'assigned', 'in_progress');
        expect(result.success).toBe(true);
      });
    });

    describe('executeAction', () => {
      it('assigns user with assign action', async () => {
        const contextWithHistory = {
          ...baseContext,
          record: { ...baseContext.record, assigned_to: null, assignment_history: '[]' },
        };

        const result = await handler.executeAction!(contextWithHistory, 'assign', {
          user_id: 'new-assignee',
        });

        expect(result.success).toBe(true);
        expect(result.modifications?.assigned_to).toBe('new-assignee');
        expect(result.modifications?.assigned_at).toBeInstanceOf(Date);
        expect(result.modifications?.assigned_by).toBe('user-456');
      });

      it('fails assign action without user_id', async () => {
        const result = await handler.executeAction!(baseContext, 'assign', {});

        expect(result.success).toBe(false);
        expect(result.errors).toContain('user_id is required for assign action');
      });

      it('unassigns with unassign action', async () => {
        const contextWithAssignment = {
          ...baseContext,
          record: {
            ...baseContext.record,
            assigned_to: 'current-user',
            assignment_history: JSON.stringify([
              { assignedTo: 'current-user', assignedBy: 'admin', assignedAt: new Date().toISOString(), action: 'assigned' },
            ]),
          },
        };

        const result = await handler.executeAction!(contextWithAssignment, 'unassign', {});

        expect(result.success).toBe(true);
        expect(result.modifications?.assigned_to).toBeNull();
        expect(result.modifications?.assigned_at).toBeNull();

        const history = JSON.parse(result.modifications?.assignment_history as string);
        expect(history[history.length - 1].action).toBe('unassigned');
      });

      it('returns history with get_assignment_history action', async () => {
        const historyData = [
          { assignedTo: 'user-1', assignedBy: 'admin', assignedAt: new Date().toISOString(), action: 'assigned' },
          { assignedTo: 'user-2', assignedBy: 'admin', assignedAt: new Date().toISOString(), action: 'reassigned' },
        ];
        const contextWithHistory = {
          ...baseContext,
          record: {
            ...baseContext.record,
            assignment_history: JSON.stringify(historyData),
          },
        };

        const result = await handler.executeAction!(contextWithHistory, 'get_assignment_history', {});

        expect(result.success).toBe(true);
        const actionResult = result.modifications?._actionResult as { history: unknown[] };
        expect(actionResult.history).toHaveLength(2);
      });

      it('rejects unknown actions', async () => {
        const result = await handler.executeAction!(baseContext, 'unknown_action', {});

        expect(result.success).toBe(false);
        expect(result.errors).toContain('Unknown action: unknown_action');
      });
    });
  });
});
