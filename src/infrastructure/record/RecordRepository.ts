/**
 * Record Repository
 *
 * CRUD operations for entity records with optimistic locking support.
 * Includes schema validation to enforce structural governance.
 */

import type { TenantAwareDb, TenantAwareClient } from '../db/TenantAwareDb.js';
import type {
  RecordData,
  RecordCreateInput,
  RecordUpdateOptions,
  RecordQuery,
  RecordPage,
} from './types.js';
import {
  ConcurrencyError,
  RecordNotFoundError,
  SchemaValidationError,
} from '../../core/errors/ConcurrencyError.js';
import { getUserId } from '../../core/context/ContextStorage.js';
import { SchemaValidator } from '../../core/validation/SchemaValidator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';

/**
 * Interface for loading manifests (can be CachedManifestLoader or any loader).
 */
export interface ManifestLoaderInterface {
  load(entityName: string): Promise<EntityManifest>;
  exists?(entityName: string): Promise<boolean>;
}

export class RecordRepository {
  private validator: SchemaValidator;

  constructor(
    private db: TenantAwareDb,
    private manifestLoader?: ManifestLoaderInterface
  ) {
    // Create validator with reference resolver that checks records exist
    this.validator = new SchemaValidator(async (entity, id) => {
      const record = await this.findById(entity, id);
      return record !== null;
    });
  }

  /**
   * Find a record by ID.
   */
  async findById(
    entityName: string,
    id: string
  ): Promise<RecordData | null> {
    const rows = await this.db.query<RecordData>(
      `SELECT id, entity_name, namespace, sys_version, state as sys_state,
              created_at as sys_created_at, created_by as sys_created_by,
              updated_at as sys_updated_at, updated_by as sys_updated_by,
              data
       FROM records
       WHERE id = $1 AND entity_name = $2`,
      [id, entityName]
    );
    return rows[0] || null;
  }

  /**
   * Find records matching a query.
   */
  async find(query: RecordQuery): Promise<RecordPage> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (query.entity_name) {
      conditions.push(`entity_name = $${paramIndex++}`);
      params.push(query.entity_name);
    }

    if (query.namespace) {
      conditions.push(`namespace = $${paramIndex++}`);
      params.push(query.namespace);
    }

    if (query.sys_state) {
      conditions.push(`state = $${paramIndex++}`);
      params.push(query.sys_state);
    }

    // Handle JSONB data conditions
    if (query.data) {
      for (const [key, value] of Object.entries(query.data)) {
        conditions.push(`data->>$${paramIndex++} = $${paramIndex++}`);
        params.push(key, String(value));
      }
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count total
    const countResult = await this.db.queryOne<{ count: string }>(
      `SELECT COUNT(*) as count FROM records ${whereClause}`,
      params
    );
    const total = parseInt(countResult?.count || '0', 10);

    // Get page
    const limit = query.limit || 100;
    const offset = query.offset || 0;
    const orderBy = query.orderBy || 'created_at';
    const orderDir = query.orderDir || 'desc';

    const rows = await this.db.query<RecordData>(
      `SELECT id, entity_name, namespace, sys_version, state as sys_state,
              created_at as sys_created_at, created_by as sys_created_by,
              updated_at as sys_updated_at, updated_by as sys_updated_by,
              data
       FROM records
       ${whereClause}
       ORDER BY ${orderBy} ${orderDir}
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    return { records: rows, total, limit, offset };
  }

  /**
   * Create a new record.
   * Validates data against manifest schema before storage.
   */
  async create(input: RecordCreateInput): Promise<RecordData> {
    // Validate against manifest schema if loader is available
    if (this.manifestLoader) {
      const manifest = await this.manifestLoader.load(input.entity_name);
      const validation = await this.validator.validate(manifest, input.data || {}, {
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
    }

    const userId = getUserId();
    const now = new Date();
    const id = input.id || generateId();

    const rows = await this.db.query<RecordData>(
      `INSERT INTO records (id, entity_name, namespace, state, data, sys_version,
                           created_at, created_by, updated_at, updated_by)
       VALUES ($1, $2, $3, $4, $5, 1, $6, $7, $6, $7)
       RETURNING id, entity_name, namespace, sys_version, state as sys_state,
                 created_at as sys_created_at, created_by as sys_created_by,
                 updated_at as sys_updated_at, updated_by as sys_updated_by,
                 data`,
      [
        id,
        input.entity_name,
        input.namespace,
        input.sys_state || 'draft',
        JSON.stringify(input.data || {}),
        now,
        userId,
      ]
    );

    return rows[0];
  }

  /**
   * Update a record's data fields.
   * Validates changes against manifest schema before storage.
   * Supports optimistic locking via expectedVersion option.
   */
  async update(
    entityName: string,
    id: string,
    changes: Record<string, unknown>,
    options: RecordUpdateOptions = {}
  ): Promise<RecordData> {
    // Validate changes against manifest schema if loader is available
    if (this.manifestLoader) {
      const manifest = await this.manifestLoader.load(entityName);
      const validation = await this.validator.validate(manifest, changes, {
        requireAllRequired: false, // Partial update - don't require all fields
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

    const userId = getUserId();

    return this.db.transaction(async (client) => {
      if (options.expectedVersion !== undefined) {
        return this.updateWithVersionCheck(
          client,
          entityName,
          id,
          changes,
          options.expectedVersion,
          userId
        );
      }

      return this.updateWithoutVersionCheck(
        client,
        entityName,
        id,
        changes,
        userId
      );
    });
  }

  /**
   * Update a record's state.
   * Supports optimistic locking via expectedVersion option.
   */
  async updateState(
    entityName: string,
    id: string,
    newState: string,
    options: RecordUpdateOptions = {}
  ): Promise<RecordData> {
    const userId = getUserId();

    return this.db.transaction(async (client) => {
      if (options.expectedVersion !== undefined) {
        return this.updateStateWithVersionCheck(
          client,
          entityName,
          id,
          newState,
          options.expectedVersion,
          userId
        );
      }

      return this.updateStateWithoutVersionCheck(
        client,
        entityName,
        id,
        newState,
        userId
      );
    });
  }

  /**
   * Delete a record by ID.
   */
  async delete(entityName: string, id: string): Promise<boolean> {
    const rowCount = await this.db.execute(
      `DELETE FROM records WHERE id = $1 AND entity_name = $2`,
      [id, entityName]
    );
    return rowCount > 0;
  }

  private async updateWithVersionCheck(
    client: TenantAwareClient,
    entityName: string,
    id: string,
    changes: Record<string, unknown>,
    expectedVersion: number,
    userId: string
  ): Promise<RecordData> {
    const result = await client.query<RecordData>(
      `UPDATE records
       SET data = data || $1,
           sys_version = sys_version + 1,
           updated_at = NOW(),
           updated_by = $2
       WHERE id = $3 AND entity_name = $4 AND sys_version = $5
       RETURNING id, entity_name, namespace, sys_version, state as sys_state,
                 created_at as sys_created_at, created_by as sys_created_by,
                 updated_at as sys_updated_at, updated_by as sys_updated_by,
                 data`,
      [JSON.stringify(changes), userId, id, entityName, expectedVersion]
    );

    if (result.length === 0) {
      await this.throwConcurrencyOrNotFound(client, entityName, id, expectedVersion);
    }

    return result[0];
  }

  private async updateWithoutVersionCheck(
    client: TenantAwareClient,
    entityName: string,
    id: string,
    changes: Record<string, unknown>,
    userId: string
  ): Promise<RecordData> {
    const result = await client.query<RecordData>(
      `UPDATE records
       SET data = data || $1,
           sys_version = sys_version + 1,
           updated_at = NOW(),
           updated_by = $2
       WHERE id = $3 AND entity_name = $4
       RETURNING id, entity_name, namespace, sys_version, state as sys_state,
                 created_at as sys_created_at, created_by as sys_created_by,
                 updated_at as sys_updated_at, updated_by as sys_updated_by,
                 data`,
      [JSON.stringify(changes), userId, id, entityName]
    );

    if (result.length === 0) {
      throw new RecordNotFoundError(id, entityName);
    }

    return result[0];
  }

  private async updateStateWithVersionCheck(
    client: TenantAwareClient,
    entityName: string,
    id: string,
    newState: string,
    expectedVersion: number,
    userId: string
  ): Promise<RecordData> {
    const result = await client.query<RecordData>(
      `UPDATE records
       SET state = $1,
           sys_version = sys_version + 1,
           updated_at = NOW(),
           updated_by = $2
       WHERE id = $3 AND entity_name = $4 AND sys_version = $5
       RETURNING id, entity_name, namespace, sys_version, state as sys_state,
                 created_at as sys_created_at, created_by as sys_created_by,
                 updated_at as sys_updated_at, updated_by as sys_updated_by,
                 data`,
      [newState, userId, id, entityName, expectedVersion]
    );

    if (result.length === 0) {
      await this.throwConcurrencyOrNotFound(client, entityName, id, expectedVersion);
    }

    return result[0];
  }

  private async updateStateWithoutVersionCheck(
    client: TenantAwareClient,
    entityName: string,
    id: string,
    newState: string,
    userId: string
  ): Promise<RecordData> {
    const result = await client.query<RecordData>(
      `UPDATE records
       SET state = $1,
           sys_version = sys_version + 1,
           updated_at = NOW(),
           updated_by = $2
       WHERE id = $3 AND entity_name = $4
       RETURNING id, entity_name, namespace, sys_version, state as sys_state,
                 created_at as sys_created_at, created_by as sys_created_by,
                 updated_at as sys_updated_at, updated_by as sys_updated_by,
                 data`,
      [newState, userId, id, entityName]
    );

    if (result.length === 0) {
      throw new RecordNotFoundError(id, entityName);
    }

    return result[0];
  }

  private async throwConcurrencyOrNotFound(
    client: TenantAwareClient,
    entityName: string,
    id: string,
    expectedVersion: number
  ): Promise<never> {
    const existing = await client.queryOne<{ sys_version: number }>(
      `SELECT sys_version FROM records WHERE id = $1 AND entity_name = $2`,
      [id, entityName]
    );

    if (!existing) {
      throw new RecordNotFoundError(id, entityName);
    }

    throw new ConcurrencyError(id, expectedVersion, existing.sys_version);
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
