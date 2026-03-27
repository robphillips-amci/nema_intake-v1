/**
 * AI Agent Governance Tests
 *
 * These tests prove that the platform's structural governance prevents
 * violations regardless of what the AI agent tries to do.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { CohesiveToolExecutor } from '../../../src/core/agent/executor/ToolExecutor.js';
import { createTestContext } from '../../../src/core/context/TestContext.js';
import { ConcurrencyError } from '../../../src/core/errors/ConcurrencyError.js';
import type { RequestContext } from '../../../src/core/context/RequestContext.js';
import type { AppContainer } from '../../../src/core/container.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

// Mock container for testing
function createMockContainer(): AppContainer {
  const manifests = new Map<string, EntityManifest>();
  const records = new Map<string, Record<string, unknown>>();
  const traces: unknown[] = [];
  const scheduledActions: unknown[] = [];

  // Add test manifest
  manifests.set('ResourceRequest', {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    version: '1.0.0',
    description: 'Request for resources during emergency operations',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'] },
      { name: 'estimated_cost', type: 'integer' },
      { name: 'requesting_jurisdiction', type: 'reference' },
      { name: 'approval_state', type: 'string' },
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
      {
        capability: 'approval',
        binding: 'conditional',
        when: { field: 'estimated_cost', operator: '>', value: 50000 },
        config: { blocked_states: ['assigned', 'in_progress'] },
      },
      {
        capability: 'sla',
        binding: 'conditional',
        when: { field: 'urgency', operator: 'in', values: ['urgent', 'immediate'] },
        config: { target_minutes: 60 },
      },
    ],
    lifecycle: {
      states: ['draft', 'submitted', 'assigned', 'in_progress', 'fulfilled', 'closed'],
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'submitted', requires: ['title'] },
        { from: 'submitted', to: 'assigned' },
        { from: 'assigned', to: 'in_progress' },
        { from: 'in_progress', to: 'fulfilled' },
        { from: 'fulfilled', to: 'closed' },
        { from: 'submitted', to: 'closed' }, // Can cancel from submitted
      ],
    },
  });

  return {
    pool: {} as any,
    db: {
      query: async <T>(sql: string, params?: unknown[]): Promise<T[]> => {
        // Handle manifest queries
        if (sql.includes('FROM manifests')) {
          if (sql.includes('entity_name =')) {
            const entityName = params?.[0] as string;
            const manifest = manifests.get(entityName);
            if (manifest) {
              return [{ manifest, entity_name: entityName }] as T[];
            }
            return [];
          }
          // List all manifests
          return Array.from(manifests.entries()).map(([name, m]) => ({
            entity_name: name,
            namespace: m.namespace,
            version: m.version,
            manifest: m,
          })) as T[];
        }
        // Handle trace queries
        if (sql.includes('FROM traces')) {
          return traces as T[];
        }
        return [];
      },
      queryOne: async <T>(): Promise<T | null> => null,
      execute: async (): Promise<number> => 1,
      transaction: async <T>(fn: (client: any) => Promise<T>): Promise<T> => {
        return fn({
          query: async () => [],
          queryOne: async () => null,
        });
      },
    } as any,
    manifestCache: {
      get: async (name: string) => manifests.get(name) || null,
      set: async () => {},
      invalidate: async () => {},
      clear: async () => {},
      getStats: () => ({ hits: 0, misses: 0, size: 0 }),
    } as any,
    manifestLoader: {
      load: async (name: string) => {
        const manifest = manifests.get(name);
        if (!manifest) throw new Error(`Manifest not found: ${name}`);
        return manifest;
      },
      exists: async (name: string) => manifests.has(name),
      listAll: async () => Array.from(manifests.values()),
    } as any,
    recordRepo: {
      findById: async (entity: string, id: string) => {
        return records.get(`${entity}:${id}`) || null;
      },
      find: async () => ({ records: [], total: 0, limit: 100, offset: 0 }),
      create: async (input: any) => {
        const id = `rec-${Date.now()}`;
        const record = {
          id,
          entity_name: input.entity_name,
          namespace: input.namespace,
          sys_version: 1,
          sys_state: input.sys_state || 'draft',
          sys_created_at: new Date(),
          sys_created_by: 'test-user',
          sys_updated_at: new Date(),
          sys_updated_by: 'test-user',
          data: input.data || {},
        };
        records.set(`${input.entity_name}:${id}`, record);
        return record;
      },
      update: async (entity: string, id: string, changes: any, options?: any) => {
        const key = `${entity}:${id}`;
        const record = records.get(key);
        if (!record) throw new Error(`Record not found: ${id}`);

        if (options?.expectedVersion !== undefined) {
          if ((record as any).sys_version !== options.expectedVersion) {
            throw new ConcurrencyError(
              id,
              options.expectedVersion,
              (record as any).sys_version
            );
          }
        }

        const updated = {
          ...record,
          data: { ...(record as any).data, ...changes },
          sys_version: (record as any).sys_version + 1,
          sys_updated_at: new Date(),
        };
        records.set(key, updated);
        return updated;
      },
      updateState: async (entity: string, id: string, newState: string) => {
        const key = `${entity}:${id}`;
        const record = records.get(key);
        if (!record) throw new Error(`Record not found: ${id}`);

        const updated = {
          ...record,
          sys_state: newState,
          sys_version: (record as any).sys_version + 1,
          sys_updated_at: new Date(),
        };
        records.set(key, updated);
        return updated;
      },
      delete: async (entity: string, id: string) => {
        const key = `${entity}:${id}`;
        return records.delete(key);
      },
    } as any,
    actionRepo: {
      schedule: async (input: any) => {
        scheduledActions.push(input);
        return { id: `action-${Date.now()}`, ...input };
      },
      cancelAll: async () => 0,
      cancelForStateChange: async () => 0,
    } as any,
    createWorker: () => ({} as any),
    shutdown: async () => {},
  };
}

describe('AI Agent Governance', () => {
  let container: AppContainer;
  let executor: CohesiveToolExecutor;
  let ctx: RequestContext;

  beforeEach(() => {
    container = createMockContainer();
    executor = new CohesiveToolExecutor();
    ctx = createTestContext();
  });

  describe('State Transition Governance', () => {
    it('should allow valid state transitions', async () => {
      // Create a record
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Test Request', urgency: 'routine' },
        },
        ctx,
        container
      );

      expect(createResult.success).toBe(true);
      const recordId = (createResult.data as any).id;

      // Valid transition: draft → submitted
      const transitionResult = await executor.execute(
        'transition_state',
        {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'submitted',
        },
        ctx,
        container
      );

      expect(transitionResult.success).toBe(true);
      expect((transitionResult.data as any).sys_state).toBe('submitted');
    });

    it('should block invalid state transitions', async () => {
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Test Request', urgency: 'routine' },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // Invalid transition: draft → fulfilled (skipping states)
      const transitionResult = await executor.execute(
        'transition_state',
        {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'fulfilled',
        },
        ctx,
        container
      );

      expect(transitionResult.success).toBe(false);
      expect(transitionResult.error?.code).toBe('INVALID_TRANSITION');
      expect(transitionResult.error?.details?.allowed_transitions).toBeDefined();
    });

    it('should block transitions when required fields are missing', async () => {
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { urgency: 'routine' }, // Missing required title
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // Try to submit without title
      const transitionResult = await executor.execute(
        'transition_state',
        {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'submitted',
        },
        ctx,
        container
      );

      expect(transitionResult.success).toBe(false);
      expect(transitionResult.error?.code).toBe('MISSING_REQUIRED_FIELDS');
      expect(transitionResult.error?.details?.missing_fields).toContain('title');
    });

    it('should block transitions when approval is pending', async () => {
      // Create a high-cost request (triggers approval)
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: {
            title: 'Expensive Request',
            urgency: 'immediate',
            estimated_cost: 100000, // Over 50k threshold
          },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // Submit the request first
      const submitResult = await executor.execute(
        'transition_state',
        {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'submitted',
        },
        ctx,
        container
      );
      expect(submitResult.success).toBe(true);

      // Set approval_state to pending (simulating approval being triggered)
      await executor.execute(
        'update_record',
        {
          entity: 'ResourceRequest',
          id: recordId,
          changes: { approval_state: 'pending' },
        },
        ctx,
        container
      );

      // Try to transition to assigned (should be blocked by approval)
      const transitionResult = await executor.execute(
        'transition_state',
        {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'assigned',
        },
        ctx,
        container
      );

      expect(transitionResult.success).toBe(false);
      expect(transitionResult.error?.code).toBe('TRANSITION_BLOCKED');
      expect(transitionResult.error?.details?.blocked_by).toBe('approval');
    });
  });

  describe('Explainability', () => {
    it('should explain why escalation did not trigger', async () => {
      // Create a routine request (escalation only for immediate)
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Routine Request', urgency: 'routine' },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // Check capabilities
      const explainResult = await executor.execute(
        'explain_capabilities',
        {
          entity: 'ResourceRequest',
          record_id: recordId,
        },
        ctx,
        container
      );

      expect(explainResult.success).toBe(true);

      const escalation = (explainResult.data as any).capabilities.find(
        (c: any) => c.capability === 'escalation'
      );

      expect(escalation.is_active).toBe(false);
      expect(escalation.evaluated_against.actual_value).toBe('routine');
    });

    it('should explain which capabilities are active', async () => {
      // Create an immediate urgency request
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Urgent Request', urgency: 'immediate' },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      const explainResult = await executor.execute(
        'explain_capabilities',
        {
          entity: 'ResourceRequest',
          record_id: recordId,
        },
        ctx,
        container
      );

      expect(explainResult.success).toBe(true);

      const capabilities = (explainResult.data as any).capabilities;

      // Auditable should always be active
      const auditable = capabilities.find((c: any) => c.capability === 'audit');
      expect(auditable.is_active).toBe(true);

      // Escalation should be active for immediate urgency
      const escalation = capabilities.find((c: any) => c.capability === 'escalation');
      expect(escalation.is_active).toBe(true);

      // SLA should be active for immediate urgency
      const sla = capabilities.find((c: any) => c.capability === 'sla');
      expect(sla.is_active).toBe(true);
    });
  });

  describe('Consistency', () => {
    it('should create records consistently across multiple calls', async () => {
      const results = [];

      for (let i = 0; i < 10; i++) {
        const result = await executor.execute(
          'create_record',
          {
            entity: 'ResourceRequest',
            data: { title: `Request ${i}`, urgency: 'routine' },
          },
          ctx,
          container
        );
        results.push(result);
      }

      // All should succeed
      expect(results.every((r) => r.success)).toBe(true);

      // All should have required system fields
      for (const result of results) {
        const data = result.data as any;
        expect(data.id).toBeDefined();
        expect(data.sys_version).toBe(1);
        expect(data.sys_state).toBe('draft');
        expect(data.sys_created_at).toBeDefined();
      }
    });

    it('should enforce optimistic locking consistently', async () => {
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Concurrent Test' },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // First update with version 1
      const update1 = await executor.execute(
        'update_record',
        {
          entity: 'ResourceRequest',
          id: recordId,
          changes: { title: 'Update 1' },
          _version: 1,
        },
        ctx,
        container
      );

      expect(update1.success).toBe(true);
      expect((update1.data as any).sys_version).toBe(2);

      // Second update with stale version 1
      const update2 = await executor.execute(
        'update_record',
        {
          entity: 'ResourceRequest',
          id: recordId,
          changes: { title: 'Update 2' },
          _version: 1,
        },
        ctx,
        container
      );

      expect(update2.success).toBe(false);
      expect(update2.error?.code).toBe('CONFLICT');
    });
  });

  describe('Validate Without Execute', () => {
    it('should validate transition without performing it', async () => {
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Test' },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // Validate a transition that would fail
      const validateResult = await executor.execute(
        'validate_transition',
        {
          entity: 'ResourceRequest',
          record_id: recordId,
          to_state: 'fulfilled',
        },
        ctx,
        container
      );

      expect(validateResult.success).toBe(true);
      expect((validateResult.data as any).valid).toBe(false);
      expect((validateResult.data as any).reason).toBe('INVALID_TRANSITION');

      // Record should still be in draft
      const getResult = await executor.execute(
        'get_record',
        {
          entity: 'ResourceRequest',
          id: recordId,
        },
        ctx,
        container
      );

      expect((getResult.data as any).sys_state).toBe('draft');
    });

    it('should validate that a valid transition passes', async () => {
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'Test' },
        },
        ctx,
        container
      );

      const recordId = (createResult.data as any).id;

      // Validate a transition that should succeed
      const validateResult = await executor.execute(
        'validate_transition',
        {
          entity: 'ResourceRequest',
          record_id: recordId,
          to_state: 'submitted',
        },
        ctx,
        container
      );

      expect(validateResult.success).toBe(true);
      expect((validateResult.data as any).valid).toBe(true);
      expect((validateResult.data as any).current_state).toBe('draft');
      expect((validateResult.data as any).target_state).toBe('submitted');
    });
  });

  describe('Entity Discovery', () => {
    it('should list available entities', async () => {
      const result = await executor.execute('list_entities', {}, ctx, container);

      expect(result.success).toBe(true);
      const entities = result.data as any[];
      expect(entities.length).toBeGreaterThan(0);

      const resourceRequest = entities.find((e) => e.entity === 'ResourceRequest');
      expect(resourceRequest).toBeDefined();
      expect(resourceRequest.namespace).toBe('emergency_management');
    });

    it('should get manifest for an entity', async () => {
      const result = await executor.execute(
        'get_manifest',
        { entity: 'ResourceRequest' },
        ctx,
        container
      );

      expect(result.success).toBe(true);
      const manifest = result.data as EntityManifest;
      expect(manifest.entity).toBe('ResourceRequest');
      expect(manifest.capabilities.length).toBeGreaterThan(0);
      expect(manifest.lifecycle?.states).toContain('draft');
    });

    it('should return error for unknown entity', async () => {
      const result = await executor.execute(
        'get_manifest',
        { entity: 'NonExistent' },
        ctx,
        container
      );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('UNKNOWN_ENTITY');
    });
  });

  describe('CRUD Operations', () => {
    it('should create, read, update, and delete records', async () => {
      // Create
      const createResult = await executor.execute(
        'create_record',
        {
          entity: 'ResourceRequest',
          data: { title: 'CRUD Test', urgency: 'routine' },
        },
        ctx,
        container
      );
      expect(createResult.success).toBe(true);
      const recordId = (createResult.data as any).id;

      // Read
      const readResult = await executor.execute(
        'get_record',
        { entity: 'ResourceRequest', id: recordId },
        ctx,
        container
      );
      expect(readResult.success).toBe(true);
      expect((readResult.data as any).title).toBe('CRUD Test');

      // Update
      const updateResult = await executor.execute(
        'update_record',
        {
          entity: 'ResourceRequest',
          id: recordId,
          changes: { title: 'Updated CRUD Test' },
        },
        ctx,
        container
      );
      expect(updateResult.success).toBe(true);
      expect((updateResult.data as any).title).toBe('Updated CRUD Test');

      // Delete
      const deleteResult = await executor.execute(
        'delete_record',
        { entity: 'ResourceRequest', id: recordId },
        ctx,
        container
      );
      expect(deleteResult.success).toBe(true);

      // Verify deleted
      const verifyResult = await executor.execute(
        'get_record',
        { entity: 'ResourceRequest', id: recordId },
        ctx,
        container
      );
      expect(verifyResult.success).toBe(false);
      expect(verifyResult.error?.code).toBe('NOT_FOUND');
    });
  });
});
