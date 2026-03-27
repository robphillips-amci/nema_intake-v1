import type { DatabasePool } from './types.js';

export interface Migration {
  id: string;
  sql: string;
}

export async function runMigration(
  pool: DatabasePool,
  schema: string,
  migration: Migration
): Promise<void> {
  // Create schema_migrations table if not exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.schema_migrations (
      id VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP DEFAULT NOW()
    )
  `);

  // Check if migration already applied
  const exists = await pool.query(
    `SELECT id FROM ${schema}.schema_migrations WHERE id = $1`,
    [migration.id]
  );

  if (exists.rows.length === 0) {
    // Apply migration in transaction
    await pool.query('BEGIN');
    try {
      // Set search_path to use the correct schema
      await pool.query(`SET search_path TO ${schema}`);
      await pool.query(migration.sql);
      await pool.query(
        `INSERT INTO ${schema}.schema_migrations (id) VALUES ($1)`,
        [migration.id]
      );
      await pool.query('COMMIT');
      console.log(`✓ Applied migration: ${migration.id}`);
    } catch (error) {
      await pool.query('ROLLBACK');
      console.error(`✗ Failed to apply migration: ${migration.id}`);
      throw error;
    }
  } else {
    console.log(`⊘ Skipping migration (already applied): ${migration.id}`);
  }
}
