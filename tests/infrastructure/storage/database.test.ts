import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import {
  initializeDatabase,
  closeDatabase,
  healthCheck,
  query,
} from '../../../src/infrastructure/storage/db.js';
import {
  createManifest,
  getActiveManifest,
  listManifests,
} from '../../../src/infrastructure/storage/manifests.js';
import {
  createRecord,
  getRecordById,
  updateRecord,
  listRecords,
} from '../../../src/infrastructure/storage/records.js';
import { saveTrace, getTracesForRecord } from '../../../src/infrastructure/storage/traces.js';
import { TraceBuilder } from '../../../src/core/schema/trace.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

// Skip tests if database is not available
const isDatabaseAvailable = async (): Promise<boolean> => {
  try {
    initializeDatabase();
    return await healthCheck();
  } catch {
    return false;
  }
};

describe.skipIf(!(await isDatabaseAvailable()))('Database Storage', () => {
  beforeAll(async () => {
    initializeDatabase();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  describe('Manifests', () => {
    const testManifest: EntityManifest = {
      entity: 'TestEntity',
      namespace: 'test_namespace',
      version: '1.0.0',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'status', type: 'enum', values: ['active', 'inactive'] },
      ],
      capabilities: [
        { capability: 'audit', binding: 'always' },
      ],
    };

    beforeEach(async () => {
      // Clean up test data
      await query('DELETE FROM manifests WHERE namespace = $1', ['test_namespace']);
    });

    it('creates and retrieves a manifest', async () => {
      const stored = await createManifest(testManifest);

      expect(stored.id).toBeDefined();
      expect(stored.entityName).toBe('TestEntity');
      expect(stored.namespace).toBe('test_namespace');
      expect(stored.isActive).toBe(true);

      const retrieved = await getActiveManifest('TestEntity', 'test_namespace');
      expect(retrieved).not.toBeNull();
      expect(retrieved?.manifest.entity).toBe('TestEntity');
    });

    it('lists manifests by namespace', async () => {
      await createManifest(testManifest);
      await createManifest({ ...testManifest, entity: 'AnotherEntity' });

      const manifests = await listManifests('test_namespace');
      expect(manifests.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Records', () => {
    beforeEach(async () => {
      await query('DELETE FROM records WHERE namespace = $1', ['test_namespace']);
    });

    it('creates and retrieves a record', async () => {
      const record = await createRecord({
        entityName: 'TestEntity',
        namespace: 'test_namespace',
        state: 'draft',
        data: { title: 'Test Record', priority: 'high' },
        createdBy: 'test-user',
      });

      expect(record.id).toBeDefined();
      expect(record.state).toBe('draft');
      expect(record.data.title).toBe('Test Record');

      const retrieved = await getRecordById(record.id);
      expect(retrieved).not.toBeNull();
      expect(retrieved?.data.title).toBe('Test Record');
    });

    it('updates a record', async () => {
      const record = await createRecord({
        entityName: 'TestEntity',
        namespace: 'test_namespace',
        data: { title: 'Original' },
      });

      const updated = await updateRecord(
        record.id,
        { title: 'Updated', newField: 'added' },
        'updater'
      );

      expect(updated?.data.title).toBe('Updated');
      expect(updated?.data.newField).toBe('added');
      expect(updated?.updatedBy).toBe('updater');
    });

    it('lists records with filtering', async () => {
      await createRecord({
        entityName: 'TestEntity',
        namespace: 'test_namespace',
        state: 'active',
        data: { title: 'Active 1' },
      });
      await createRecord({
        entityName: 'TestEntity',
        namespace: 'test_namespace',
        state: 'inactive',
        data: { title: 'Inactive 1' },
      });

      const activeRecords = await listRecords({
        entityName: 'TestEntity',
        namespace: 'test_namespace',
        state: 'active',
      });

      expect(activeRecords.every((r) => r.state === 'active')).toBe(true);
    });
  });

  describe('Traces', () => {
    let testRecordId: string;

    beforeEach(async () => {
      await query('DELETE FROM traces WHERE namespace = $1', ['test_namespace']);
      await query('DELETE FROM records WHERE namespace = $1', ['test_namespace']);

      const record = await createRecord({
        entityName: 'TestEntity',
        namespace: 'test_namespace',
        data: { title: 'Test' },
      });
      testRecordId = record.id;
    });

    it('saves and retrieves traces', async () => {
      const trace = new TraceBuilder(
        testRecordId,
        'TestEntity',
        'test_namespace',
        'create',
        'test-user'
      )
        .capabilityActivated('audit', 'Auditable activated (binding: always)')
        .actionExecuted(
          'audit',
          { type: 'initialize_audit_fields', parameters: {}, result: 'success' },
          'Audit fields initialized'
        )
        .build('Record created with auditing');

      const stored = await saveTrace(trace);
      expect(stored.id).toBe(trace.id);
      expect(stored.entries.length).toBe(2);

      const traces = await getTracesForRecord(testRecordId);
      expect(traces.length).toBe(1);
      expect(traces[0].event).toBe('create');
    });
  });
});
