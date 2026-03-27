import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase, query, closeDatabase } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIGRATIONS_DIR = path.join(__dirname, '../migrations');

interface Migration {
  name: string;
  sql: string;
}

async function getAppliedMigrations(): Promise<Set<string>> {
  try {
    // Check if migrations table exists
    const tableCheck = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = '_migrations'
      ) as exists
    `);

    if (!tableCheck.rows[0]?.exists) {
      return new Set();
    }

    const result = await query<{ name: string }>('SELECT name FROM _migrations ORDER BY id');
    return new Set(result.rows.map((row) => row.name));
  } catch {
    return new Set();
  }
}

function loadMigrations(): Migration[] {
  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  return files.map((file) => ({
    name: file.replace('.sql', ''),
    sql: fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf-8'),
  }));
}

async function runMigrations(): Promise<void> {
  console.log('Starting database migration...');

  initializeDatabase();

  const applied = await getAppliedMigrations();
  const migrations = loadMigrations();
  const pending = migrations.filter((m) => !applied.has(m.name));

  if (pending.length === 0) {
    console.log('No pending migrations.');
    return;
  }

  console.log(`Found ${pending.length} pending migration(s).`);

  for (const migration of pending) {
    console.log(`Applying migration: ${migration.name}`);

    try {
      await query(migration.sql);
      console.log(`  ✓ ${migration.name} applied successfully`);
    } catch (error) {
      console.error(`  ✗ ${migration.name} failed:`, error);
      throw error;
    }
  }

  console.log('All migrations completed successfully.');
}

// Run if executed directly
runMigrations()
  .then(() => closeDatabase())
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
