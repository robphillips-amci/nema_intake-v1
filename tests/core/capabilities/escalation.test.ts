import { describe, it, expect, beforeEach } from 'vitest';
import {
  escalationContract,
  createEscalationHandler,
} from '../../../src/core/capabilities/escalation.js';
import type { ExecutionContext, FieldChange } from '../../../src/core/schema/capability.js';

describe('Escalation Capability', () => {
  describe('Contract', () => {
    it('has correct name and version', () => {
      expect(escalationContract.name).toBe('escalation');
      expect(escalationContract.version).toBe('1.0.0');
    });

    it('requires assigned_to field (optional)', () => {
      const requiredField = escalationContract.requires.fields.find(
        (f) => f.name === 'assigned_to'
      );
      expect(requiredField).toBeDefined();
      expect(requiredField?.optional).toBe(true);
    });

    it('provides escalation tracking fields', () => {
      const fieldNames = escalationContract.provides.fields.map((f) => f.name);
      expect(fieldNames).toContain('escalation_scheduled_at');
      expect(fieldNames).toContain('escalation_due_at');
      expect(fieldNames).toContain('escalation_status');
      expect(fieldNames).toContain('escalated_to');
      expect(fieldNames).toContain('escalated_at');
    });

    it('provides escalation actions', () => {
      expect(escalationContract.provides.actions).toContain('check_escalation');
      expect(escalationContract.provides.actions).toContain('escalate_now');
      expect(escalationContract.provides.actions).toContain('cancel_escalation');
    });

    it('interacts with assignable and auditable', () => {
      const assignableInteraction = escalationContract.interactions?.find(
        (i) => i.capability === 'assignment'
      );
      expect(assignableInteraction?.type).toBe('requires');

      const auditableInteraction = escalationContract.interactions?.find(
        (i) => i.capability === 'audit'
      );
      expect(auditableInteraction?.type).toBe('enhances');
    });
  });

  describe('Handler', () => {
    let handler: ReturnType<typeof createEscalationHandler>;
    let baseContext: ExecutionContext;

    beforeEach(() => {
      handler = createEscalationHandler();
      baseContext = {
        recordId: 'test-record-123',
        entityName: 'ResourceRequest',
        namespace: 'emergency_management',
        record: { title: 'Test', urgency: 'immediate' },
        user: { id: 'user-456', roles: ['admin'] },
        timestamp: new Date(),
        event: 'create',
        config: { threshold_minutes: 15, escalate_to: 'role:supervisor' },
      };
    });

    describe('onRecordCreate', () => {
      it('schedules escalation when not assigned', () => {
        const result = handler.onRecordCreate!(baseContext);

        expect(result.success).toBe(true);
        expect(result.modifications?.escalation_status).toBe('pending');
        expect(result.modifications?.escalation_scheduled_at).toBeInstanceOf(Date);
        expect(result.modifications?.escalation_due_at).toBeInstanceOf(Date);

        // Check scheduled action
        expect(result.scheduledActions).toHaveLength(1);
        expect(result.scheduledActions![0].actionType).toBe('check_escalation');
        expect(result.scheduledActions![0].capability).toBe('escalation');
      });

      it('does not schedule escalation when already assigned', () => {
        const contextWithAssignment = {
          ...baseContext,
          record: { ...baseContext.record, assigned_to: 'some-user' },
        };

        const result = handler.onRecordCreate!(contextWithAssignment);

        expect(result.success).toBe(true);
        expect(result.modifications?.escalation_status).toBe('not_needed');
        expect(result.scheduledActions).toBeUndefined();
      });

      it('uses configured threshold for due time', () => {
        const contextWith30Min = {
          ...baseContext,
          config: { threshold_minutes: 30, escalate_to: 'role:manager' },
        };

        const result = handler.onRecordCreate!(contextWith30Min);
        const scheduledAt = result.modifications?.escalation_scheduled_at as Date;
        const dueAt = result.modifications?.escalation_due_at as Date;

        const diffMinutes = (dueAt.getTime() - scheduledAt.getTime()) / (60 * 1000);
        expect(diffMinutes).toBeCloseTo(30, 0);
      });
    });

    describe('onRecordUpdate', () => {
      it('cancels escalation when record gets assigned', () => {
        const contextWithPending = {
          ...baseContext,
          record: { ...baseContext.record, escalation_status: 'pending' },
        };
        const changes: FieldChange[] = [
          { field: 'assigned_to', oldValue: null, newValue: 'new-assignee' },
        ];

        const result = handler.onRecordUpdate!(contextWithPending, changes);

        expect(result.success).toBe(true);
        expect(result.modifications?.escalation_status).toBe('cancelled');
        expect(result.modifications?.escalation_due_at).toBeNull();
      });

      it('reschedules escalation when assignment removed', () => {
        const contextWithCancelled = {
          ...baseContext,
          record: { ...baseContext.record, escalation_status: 'cancelled' },
        };
        const changes: FieldChange[] = [
          { field: 'assigned_to', oldValue: 'old-user', newValue: null },
        ];

        const result = handler.onRecordUpdate!(contextWithCancelled, changes);

        expect(result.success).toBe(true);
        expect(result.modifications?.escalation_status).toBe('pending');
        expect(result.modifications?.escalation_due_at).toBeInstanceOf(Date);
        expect(result.scheduledActions).toHaveLength(1);
      });

      it('does nothing when non-assignment fields change', () => {
        const changes: FieldChange[] = [
          { field: 'title', oldValue: 'Old', newValue: 'New' },
        ];

        const result = handler.onRecordUpdate!(baseContext, changes);

        expect(result.success).toBe(true);
        expect(result.modifications).toBeUndefined();
      });
    });

    describe('onStateChange', () => {
      it('cancels escalation when moving to terminal state', () => {
        const contextWithPending = {
          ...baseContext,
          record: { ...baseContext.record, escalation_status: 'pending' },
        };

        const result = handler.onStateChange!(contextWithPending, 'in_progress', 'closed');

        expect(result.success).toBe(true);
        expect(result.modifications?.escalation_status).toBe('cancelled');
      });

      it('does not affect escalation for non-terminal states', () => {
        const contextWithPending = {
          ...baseContext,
          record: { ...baseContext.record, escalation_status: 'pending' },
        };

        const result = handler.onStateChange!(contextWithPending, 'draft', 'submitted');

        expect(result.success).toBe(true);
        expect(result.modifications).toBeUndefined();
      });
    });

    describe('executeAction', () => {
      describe('check_escalation', () => {
        it('escalates when still unassigned and pending', async () => {
          const contextPending = {
            ...baseContext,
            record: {
              ...baseContext.record,
              escalation_status: 'pending',
              assigned_to: null,
            },
          };

          const result = await handler.executeAction!(
            contextPending,
            'check_escalation',
            { escalate_to: 'role:regional_coordinator', auto_escalate: true }
          );

          expect(result.success).toBe(true);
          expect(result.modifications?.escalation_status).toBe('escalated');
          expect(result.modifications?.escalated_to).toBe('role:regional_coordinator');
          expect(result.modifications?.escalated_at).toBeInstanceOf(Date);
        });

        it('does nothing when already assigned', async () => {
          const contextAssigned = {
            ...baseContext,
            record: {
              ...baseContext.record,
              escalation_status: 'pending',
              assigned_to: 'some-user',
            },
          };

          const result = await handler.executeAction!(
            contextAssigned,
            'check_escalation',
            { escalate_to: 'role:supervisor' }
          );

          expect(result.success).toBe(true);
          expect(result.modifications).toBeUndefined();
        });

        it('marks as overdue when auto_escalate is false', async () => {
          const contextPending = {
            ...baseContext,
            record: {
              ...baseContext.record,
              escalation_status: 'pending',
              assigned_to: null,
            },
          };

          const result = await handler.executeAction!(
            contextPending,
            'check_escalation',
            { escalate_to: 'role:supervisor', auto_escalate: false }
          );

          expect(result.success).toBe(true);
          expect(result.modifications?.escalation_status).toBe('overdue');
        });
      });

      describe('escalate_now', () => {
        it('immediately escalates the record', async () => {
          const result = await handler.executeAction!(
            baseContext,
            'escalate_now',
            { escalate_to: 'role:emergency_manager' }
          );

          expect(result.success).toBe(true);
          expect(result.modifications?.escalation_status).toBe('escalated');
          expect(result.modifications?.escalated_to).toBe('role:emergency_manager');
          expect(result.modifications?.escalated_at).toBeInstanceOf(Date);
        });
      });

      describe('cancel_escalation', () => {
        it('cancels pending escalation', async () => {
          const contextPending = {
            ...baseContext,
            record: { ...baseContext.record, escalation_status: 'pending' },
          };

          const result = await handler.executeAction!(
            contextPending,
            'cancel_escalation',
            {}
          );

          expect(result.success).toBe(true);
          expect(result.modifications?.escalation_status).toBe('cancelled');
        });

        it('fails when escalation is not pending', async () => {
          const contextNotPending = {
            ...baseContext,
            record: { ...baseContext.record, escalation_status: 'escalated' },
          };

          const result = await handler.executeAction!(
            contextNotPending,
            'cancel_escalation',
            {}
          );

          expect(result.success).toBe(false);
          expect(result.errors).toContain('Can only cancel pending escalations');
        });
      });

      it('rejects unknown actions', async () => {
        const result = await handler.executeAction!(baseContext, 'unknown', {});

        expect(result.success).toBe(false);
        expect(result.errors).toContain('Unknown action: unknown');
      });
    });
  });
});
