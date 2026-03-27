/**
 * Tenant-Aware Database Layer
 *
 * Wraps pg Pool to automatically set the search_path based on request context.
 */

import type { Pool, PoolClient } from 'pg';
import { getContext, getTenantSchema } from '../../core/context/ContextStorage.js';

/**
 * Database wrapper that sets tenant schema on each operation.
 */
export class TenantAwareDb {
  constructor(private pool: Pool) {}

  /**
   * Execute a query and return all rows.
   */
  async query<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T[]> {
    const client = await this.pool.connect();
    try {
      await this.setTenantSchema(client);
      const result = await client.query(sql, params);
      return result.rows as T[];
    } finally {
      client.release();
    }
  }

  /**
   * Execute a query and return the first row or null.
   */
  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] || null;
  }

  /**
   * Execute a query and return the affected row count.
   */
  async execute(sql: string, params?: unknown[]): Promise<number> {
    const client = await this.pool.connect();
    try {
      await this.setTenantSchema(client);
      const result = await client.query(sql, params);
      return result.rowCount || 0;
    } finally {
      client.release();
    }
  }

  /**
   * Run a function within a transaction.
   */
  async transaction<T>(
    fn: (client: TenantAwareClient) => Promise<T>
  ): Promise<T> {
    const client = await this.pool.connect();
    try {
      await this.setTenantSchema(client);
      await client.query('BEGIN');

      const tenantClient = new TenantAwareClient(client);
      const result = await fn(tenantClient);

      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get the underlying pool for direct access (use sparingly).
   */
  getPool(): Pool {
    return this.pool;
  }

  private async setTenantSchema(client: PoolClient): Promise<void> {
    const schema = getTenantSchema();
    // Use parameterized query to prevent SQL injection
    await client.query(`SET search_path TO ${this.escapeIdentifier(schema)}, public`);
  }

  private escapeIdentifier(identifier: string): string {
    // Basic identifier escaping - only allow alphanumeric and underscore
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(identifier)) {
      throw new Error(`Invalid schema identifier: ${identifier}`);
    }
    return identifier;
  }
}

/**
 * Client wrapper for use within transactions.
 */
export class TenantAwareClient {
  constructor(private client: PoolClient) {}

  async query<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T[]> {
    const result = await this.client.query(sql, params);
    return result.rows as T[];
  }

  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] || null;
  }

  async execute(sql: string, params?: unknown[]): Promise<number> {
    const result = await this.client.query(sql, params);
    return result.rowCount || 0;
  }
}
