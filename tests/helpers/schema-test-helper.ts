import { createPool } from '@cohesive/db';
import type { DatabasePool } from '@cohesive/db';
import { randomUUID } from 'crypto';

/**
 * Create an isolated test schema for parallel test execution
 *
 * Each test gets its own PostgreSQL schema, enabling true parallel testing
 * without conflicts. The schema is automatically cleaned up after the test.
 *
 * Usage:
 * ```typescript
 * test('my test', async () => {
 *   const { pool, schema, cleanup } = await createTestSchema();
 *   try {
 *     // Run test with isolated pool
 *     await pool.query('CREATE TABLE test (id UUID)');
 *     // ...
 *   } finally {
 *     await cleanup();
 *   }
 * });
 * ```
 */
export async function createTestSchema(): Promise<{
  pool: DatabasePool;
  schema: string;
  cleanup: () => Promise<void>;
}> {
  // Generate unique schema name using UUID (replace hyphens for PostgreSQL identifier)
  const schema = `test_${randomUUID().replace(/-/g, '_')}`;

  // Create connection pool with isolated schema
  const pool = createPool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost/cohesive_test',
    schema,
  });

  // Create the schema and set search path
  await pool.query(`CREATE SCHEMA ${schema}`);
  await pool.query(`SET search_path TO ${schema}, platform, public`);

  // Cleanup function to drop schema and close pool
  const cleanup = async () => {
    try {
      await pool.query(`DROP SCHEMA ${schema} CASCADE`);
    } catch (err) {
      console.error(`Failed to drop schema ${schema}:`, err);
    } finally {
      await pool.end();
    }
  };

  return { pool, schema, cleanup };
}
