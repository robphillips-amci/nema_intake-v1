// ✅ GENERATED ONCE - You own this file
import 'dotenv/config';
import { createPool } from './database.js';
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function runMigration(pool: any, schema: string, migration: { id: string; sql: string }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if migration already ran
    const check = await client.query(
      `SELECT id FROM ${schema}.migrations WHERE id = $1`,
      [migration.id]
    );

    if (check.rows.length > 0) {
      console.log(`⏭️  Skipping ${migration.id} (already applied)`);
      await client.query('COMMIT');
      return;
    }

    // Run migration
    await client.query(migration.sql);

    // Record migration
    await client.query(
      `INSERT INTO ${schema}.migrations (id, applied_at) VALUES ($1, NOW())`,
      [migration.id]
    );

    await client.query('COMMIT');
    console.log(`✅ Applied ${migration.id}`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function runMigrations() {
  const pool = createPool();
  const schema = process.env.DB_SCHEMA || 'nema';

  console.log(`Running migrations in schema: ${schema}...`);

  // Ensure schema exists
  await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);

  // Set search_path for this session
  await pool.query(`SET search_path TO ${schema}, platform, public`);

  // Ensure migrations table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL
    );
  `);

  // Load all migration files dynamically
  const migrationsDir = join(__dirname, '../generated/api/migrations');
  const migrationFiles = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of migrationFiles) {
    const sql = await readFile(join(migrationsDir, file), 'utf-8');
    await runMigration(pool, schema, {
      id: file.replace('.sql', ''),
      sql
    });
  }

  console.log('✅ All migrations complete');
  await pool.end();
}

// Run if called directly
runMigrations()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
