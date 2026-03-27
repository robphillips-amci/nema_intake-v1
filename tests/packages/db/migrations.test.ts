import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runMigration } from '../../../packages/@cohesive/db/src/migrations.js';
import type { DatabasePool } from '../../../packages/@cohesive/db/src/types.js';

describe('runMigration', () => {
  let mockPool: DatabasePool;

  beforeEach(() => {
    mockPool = {
      query: vi.fn().mockResolvedValue({ rows: [] }),
    } as any;
  });

  it('should create schema_migrations table if not exists', async () => {
    const migration = {
      id: 'test_migration_001',
      sql: 'CREATE TABLE test (id INT);',
    };

    await runMigration(mockPool, 'test_schema', migration);

    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS test_schema.schema_migrations')
    );
  });

  it('should apply migration if not already applied', async () => {
    const migration = {
      id: 'test_migration_001',
      sql: 'CREATE TABLE test (id INT);',
    };

    (mockPool.query as any)
      .mockResolvedValueOnce({ rows: [] }) // CREATE schema_migrations
      .mockResolvedValueOnce({ rows: [] }) // Check if exists
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({}) // Migration SQL
      .mockResolvedValueOnce({}) // INSERT tracking
      .mockResolvedValueOnce({}); // COMMIT

    await runMigration(mockPool, 'test_schema', migration);

    expect(mockPool.query).toHaveBeenCalledWith('CREATE TABLE test (id INT);');
  });

  it('should skip migration if already applied', async () => {
    const migration = {
      id: 'test_migration_001',
      sql: 'CREATE TABLE test (id INT);',
    };

    (mockPool.query as any)
      .mockResolvedValueOnce({ rows: [] }) // CREATE schema_migrations
      .mockResolvedValueOnce({ rows: [{ id: 'test_migration_001' }] }); // Already exists

    await runMigration(mockPool, 'test_schema', migration);

    // Should not run migration SQL
    expect(mockPool.query).not.toHaveBeenCalledWith('CREATE TABLE test (id INT);');
  });
});
