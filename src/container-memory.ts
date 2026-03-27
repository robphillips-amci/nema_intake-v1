/**
 * In-Memory Application Container
 *
 * A lightweight container for development/testing without a database.
 */

import type { Pool } from 'pg';
import type { AppContainer } from './container.js';
import type { CachedManifestLoader, ManifestLoader } from './infrastructure/cache/CachedManifestLoader.js';
import type { InMemoryManifestCache } from './infrastructure/cache/InMemoryManifestCache.js';
import type { RecordRepository } from './infrastructure/record/RecordRepository.js';
import type { ScheduledActionRepository } from './infrastructure/worker/ScheduledActionRepository.js';
import type { ScheduledActionWorker } from './infrastructure/worker/ScheduledActionWorker.js';
import type { TenantAwareDb } from './infrastructure/db/TenantAwareDb.js';
import type { EntityManifest } from './core/schema/manifest.js';
import { SchemaValidator } from './core/validation/SchemaValidator.js';
import { SchemaValidationError } from './core/errors/ConcurrencyError.js';

// In-memory stores
const manifestStore = new Map<string, EntityManifest>();
const recordStore = new Map<string, InMemoryRecord>();
const scheduledActions = new Map<string, ScheduledAction[]>();

interface InMemoryRecord {
  id: string;
  entity_name: string;
  namespace: string;
  sys_version: number;
  sys_state: string;
  sys_created_at: Date;
  sys_created_by: string;
  sys_updated_at: Date;
  sys_updated_by: string;
  data: Record<string, unknown>;
  [key: string]: unknown; // Index signature for dynamic access
}

interface ScheduledAction {
  id: string;
  record_id: string;
  entity_name: string;
  capability: string;
  action_type: string;
  scheduled_for: Date;
  parameters: Record<string, unknown>;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  locked_by: string | null;
  locked_at: Date | null;
  attempts: number;
  last_error: string | null;
  created_at: Date;
  executed_at: Date | null;
}

function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Create an in-memory manifest loader.
 */
function createInMemoryManifestLoader(): ManifestLoader {
  return {
    async load(entityName: string): Promise<EntityManifest> {
      const manifest = manifestStore.get(entityName);
      if (!manifest) {
        throw new Error(`Manifest not found: ${entityName}`);
      }
      return manifest;
    },
    async exists(entityName: string): Promise<boolean> {
      return manifestStore.has(entityName);
    },
    async listAll(): Promise<EntityManifest[]> {
      return Array.from(manifestStore.values());
    },
    async register(manifest: EntityManifest): Promise<void> {
      manifestStore.set(manifest.entity, manifest);
    },
    async unregister(entityName: string): Promise<void> {
      manifestStore.delete(entityName);
    },
  };
}

/**
 * Create an in-memory record repository with schema validation.
 */
function createInMemoryRecordRepo(): Partial<RecordRepository> {
  // Reference resolver to check if referenced records exist
  const referenceResolver = async (entity: string, id: string): Promise<boolean> => {
    const record = recordStore.get(id);
    return record !== null && record !== undefined && record.entity_name === entity;
  };

  const validator = new SchemaValidator(referenceResolver);

  return {
    async create(input: {
      entity_name: string;
      namespace: string;
      sys_state: string;
      data: Record<string, unknown>;
    }): Promise<InMemoryRecord> {
      // Load manifest and validate
      const manifest = manifestStore.get(input.entity_name);
      if (!manifest) {
        throw new Error(`Unknown entity: ${input.entity_name}`);
      }

      // Validate data against manifest schema
      const validation = await validator.validate(manifest, input.data, {
        requireAllRequired: true,
        allowUnknownFields: false,
      });

      if (!validation.valid) {
        throw new SchemaValidationError(
          validation.errors.map((e) => ({
            field: e.field,
            code: e.code,
            message: e.message,
            expected: e.details?.expected,
            received: e.details?.received,
          }))
        );
      }

      const id = generateId();
      const now = new Date();
      const record: InMemoryRecord = {
        id,
        entity_name: input.entity_name,
        namespace: input.namespace,
        sys_version: 1,
        sys_state: input.sys_state,
        sys_created_at: now,
        sys_created_by: 'system',
        sys_updated_at: now,
        sys_updated_by: 'system',
        data: input.data,
      };
      recordStore.set(id, record);
      return record;
    },

    async findById(entityName: string, id: string): Promise<InMemoryRecord | null> {
      const record = recordStore.get(id);
      if (!record || record.entity_name !== entityName) {
        return null;
      }
      return record;
    },

    async update(
      entityName: string,
      id: string,
      changes: Record<string, unknown>,
      options?: { expectedVersion?: number }
    ): Promise<InMemoryRecord> {
      const record = recordStore.get(id);
      if (!record || record.entity_name !== entityName) {
        throw new Error(`Record not found: ${id}`);
      }

      if (options?.expectedVersion !== undefined && record.sys_version !== options.expectedVersion) {
        const err = new Error('Version conflict');
        (err as Error & { code: string }).code = 'CONFLICT';
        throw err;
      }

      // Load manifest and validate changes
      const manifest = manifestStore.get(entityName);
      if (manifest) {
        const validation = await validator.validate(manifest, changes, {
          requireAllRequired: false, // Partial update
          allowUnknownFields: false,
        });

        if (!validation.valid) {
          throw new SchemaValidationError(
            validation.errors.map((e) => ({
              field: e.field,
              code: e.code,
              message: e.message,
              expected: e.details?.expected,
              received: e.details?.received,
            }))
          );
        }
      }

      record.data = { ...record.data, ...changes };
      record.sys_version += 1;
      record.sys_updated_at = new Date();
      return record;
    },

    async updateState(entityName: string, id: string, state: string): Promise<InMemoryRecord> {
      const record = recordStore.get(id);
      if (!record || record.entity_name !== entityName) {
        throw new Error(`Record not found: ${id}`);
      }

      record.sys_state = state;
      record.sys_version += 1;
      record.sys_updated_at = new Date();
      return record;
    },

    async find(query: {
      entity_name: string;
      sys_state?: string;
      data?: Record<string, unknown>;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDir?: 'asc' | 'desc';
    }): Promise<{ records: InMemoryRecord[]; total: number; limit: number; offset: number }> {
      let records = Array.from(recordStore.values()).filter(
        (r) => r.entity_name === query.entity_name
      );

      if (query.sys_state) {
        records = records.filter((r) => r.sys_state === query.sys_state);
      }

      if (query.data) {
        for (const [key, value] of Object.entries(query.data)) {
          records = records.filter((r) => r.data[key] === value);
        }
      }

      const total = records.length;

      // Sort
      const orderBy = query.orderBy || 'sys_created_at';
      const orderDir = query.orderDir || 'desc';
      records.sort((a, b) => {
        const aVal = a[orderBy] ?? a.data[orderBy];
        const bVal = b[orderBy] ?? b.data[orderBy];
        if (aVal === bVal) return 0;
        if (aVal === undefined || aVal === null) return 1;
        if (bVal === undefined || bVal === null) return -1;
        if (aVal < bVal) return orderDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return orderDir === 'asc' ? 1 : -1;
        return 0;
      });

      // Paginate
      const offset = query.offset || 0;
      const limit = query.limit || 20;
      records = records.slice(offset, offset + limit);

      return { records, total, limit, offset };
    },

    async delete(entityName: string, id: string): Promise<boolean> {
      const record = recordStore.get(id);
      if (!record || record.entity_name !== entityName) {
        return false;
      }
      recordStore.delete(id);
      return true;
    },
  };
}

/**
 * Create an in-memory action repository.
 */
function createInMemoryActionRepo(): Partial<ScheduledActionRepository> {
  return {
    async schedule(input: {
      record_id: string;
      entity_name: string;
      capability: string;
      action_type: string;
      scheduled_for: Date;
      parameters: Record<string, unknown>;
    }): Promise<ScheduledAction> {
      const now = new Date();
      const action: ScheduledAction = {
        id: generateId(),
        record_id: input.record_id,
        entity_name: input.entity_name,
        capability: input.capability,
        action_type: input.action_type,
        scheduled_for: input.scheduled_for,
        parameters: input.parameters,
        status: 'pending',
        locked_by: null,
        locked_at: null,
        attempts: 0,
        last_error: null,
        created_at: now,
        executed_at: null,
      };

      const actions = scheduledActions.get(input.record_id) || [];
      actions.push(action);
      scheduledActions.set(input.record_id, actions);

      return action;
    },

    async cancelAll(recordId: string): Promise<number> {
      const actions = scheduledActions.get(recordId);
      const count = actions?.length || 0;
      scheduledActions.delete(recordId);
      return count;
    },
  };
}

/**
 * Create an in-memory database wrapper.
 */
function createInMemoryDb(): Partial<TenantAwareDb> {
  return {
    async query<T>(sql: string, params?: unknown[]): Promise<T[]> {
      // Handle list_entities query
      if (sql.includes('FROM manifests')) {
        return Array.from(manifestStore.entries()).map(([name, manifest]) => ({
          entity_name: name,
          namespace: manifest.namespace || 'default',
          version: manifest.version || '1.0.0',
          manifest,
        })) as T[];
      }

      // Handle traces query (return empty for now)
      if (sql.includes('FROM traces')) {
        return [] as T[];
      }

      return [] as T[];
    },
  };
}

/**
 * Create an in-memory container.
 */
export function createInMemoryContainer(): AppContainer {
  const manifestLoader = createInMemoryManifestLoader();
  const recordRepo = createInMemoryRecordRepo();
  const actionRepo = createInMemoryActionRepo();
  const db = createInMemoryDb();

  return {
    pool: null as unknown as Pool,
    db: db as TenantAwareDb,
    manifestCache: null as unknown as InMemoryManifestCache,
    manifestLoader: {
      load: manifestLoader.load,
      exists: manifestLoader.exists,
      listAll: manifestLoader.listAll,
      register: manifestLoader.register,
      unregister: manifestLoader.unregister,
      invalidate: () => {},
    } as unknown as CachedManifestLoader,
    recordRepo: recordRepo as RecordRepository,
    actionRepo: actionRepo as ScheduledActionRepository,
    createWorker: () => null as unknown as ScheduledActionWorker,
    shutdown: async () => {},
  };
}

/**
 * Register a manifest in the in-memory store.
 */
export function registerManifest(manifest: EntityManifest): void {
  manifestStore.set(manifest.entity, manifest);
}

/**
 * Get the in-memory manifest store (for debugging).
 */
export function getManifestStore(): Map<string, EntityManifest> {
  return manifestStore;
}

/**
 * Get the in-memory record store (for debugging).
 */
export function getRecordStore(): Map<string, InMemoryRecord> {
  return recordStore;
}

/**
 * Clear all in-memory stores.
 */
export function clearStores(): void {
  manifestStore.clear();
  recordStore.clear();
  scheduledActions.clear();
}
