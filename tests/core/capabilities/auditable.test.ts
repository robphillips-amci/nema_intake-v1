import { describe, it, expect, beforeEach } from 'vitest';
import {
  auditableContract,
  createAuditableHandler,
} from '../../../src/core/capabilities/auditable.js';
import type { ExecutionContext, FieldChange } from '../../../src/core/schema/capability.js';

describe('Auditable Capability', () => {
  describe('Contract', () => {
    it('has correct name and version', () => {
      expect(auditableContract.name).toBe('audit');
      expect(auditableContract.version).toBe('1.0.0');
    });

    it('requires no fields', () => {
      expect(auditableContract.requires.fields).toHaveLength(0);
    });

    it('provides audit fields', () => {
      const fieldNames = auditableContract.provides.fields.map((f) => f.name);
      expect(fieldNames).toContain('created_at');
      expect(fieldNames).toContain('created_by');
      expect(fieldNames).toContain('updated_at');
      expect(fieldNames).toContain('updated_by');
    });

    it('marks provided fields as managed', () => {
      const managedFields = auditableContract.provides.fields.filter((f) => f.managed);
      expect(managedFields).toHaveLength(4);
    });

    it('provides track_changes behavior', () => {
      expect(auditableContract.provides.behaviors).toContain('track_changes');
    });

    it('provides get_history action', () => {
      expect(auditableContract.provides.actions).toContain('get_history');
    });
  });

  describe('Handler', () => {
    let handler: ReturnType<typeof createAuditableHandler>;
    let baseContext: ExecutionContext;

    beforeEach(() => {
      handler = createAuditableHandler();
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
      it('sets all audit fields on create', () => {
        const result = handler.onRecordCreate!(baseContext);

        expect(result.success).toBe(true);
        expect(result.modifications).toBeDefined();
        expect(result.modifications!.created_at).toBeInstanceOf(Date);
        expect(result.modifications!.created_by).toBe('user-456');
        expect(result.modifications!.updated_at).toBeInstanceOf(Date);
        expect(result.modifications!.updated_by).toBe('user-456');
      });

      it('sets null user when no user in context', () => {
        const contextWithoutUser = { ...baseContext, user: undefined };
        const result = handler.onRecordCreate!(contextWithoutUser);

        expect(result.success).toBe(true);
        expect(result.modifications!.created_by).toBeNull();
        expect(result.modifications!.updated_by).toBeNull();
      });

      it('sets created_at and updated_at to the same time', () => {
        const result = handler.onRecordCreate!(baseContext);

        const createdAt = result.modifications!.created_at as Date;
        const updatedAt = result.modifications!.updated_at as Date;
        expect(createdAt.getTime()).toBe(updatedAt.getTime());
      });
    });

    describe('onRecordUpdate', () => {
      it('updates only updated_at and updated_by', () => {
        const changes: FieldChange[] = [
          { field: 'title', oldValue: 'Old', newValue: 'New' },
        ];

        const result = handler.onRecordUpdate!(baseContext, changes);

        expect(result.success).toBe(true);
        expect(result.modifications).toBeDefined();
        expect(result.modifications!.updated_at).toBeInstanceOf(Date);
        expect(result.modifications!.updated_by).toBe('user-456');
        expect(result.modifications!.created_at).toBeUndefined();
        expect(result.modifications!.created_by).toBeUndefined();
      });

      it('handles empty changes array', () => {
        const result = handler.onRecordUpdate!(baseContext, []);

        expect(result.success).toBe(true);
        expect(result.modifications!.updated_at).toBeInstanceOf(Date);
      });
    });

    describe('onRecordDelete', () => {
      it('allows deletion without modifications', () => {
        const result = handler.onRecordDelete!(baseContext);

        expect(result.success).toBe(true);
        expect(result.modifications).toBeUndefined();
      });
    });

    describe('onStateChange', () => {
      it('updates audit fields on state change', () => {
        const result = handler.onStateChange!(baseContext, 'draft', 'submitted');

        expect(result.success).toBe(true);
        expect(result.modifications!.updated_at).toBeInstanceOf(Date);
        expect(result.modifications!.updated_by).toBe('user-456');
      });
    });

    describe('executeAction', () => {
      it('rejects unknown actions', async () => {
        const result = await handler.executeAction!(baseContext, 'unknown_action', {});

        expect(result.success).toBe(false);
        expect(result.errors).toContain('Unknown action: unknown_action');
      });

      // Note: get_history action requires database, tested in integration tests
    });
  });
});
