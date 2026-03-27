import { createPool, DatabasePool } from '@cohesive/db';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { config } from 'dotenv';

// Load environment variables explicitly
config({ path: join(__dirname, '../.env') });

let testPool: DatabasePool | null = null;
let migrationsRun = false;

export async function setupTestDatabase(): Promise<void> {
  // Create test database connection string
  const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
  const user = process.env.TEST_DATABASE_USER || 'postgres';
  const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
  const host = process.env.TEST_DATABASE_HOST || 'localhost';
  const port = process.env.TEST_DATABASE_PORT || '5432';

  const connectionString = `postgresql://${user}:${password}@${host}:${port}/${dbName}`;

  // Only create pool once
  if (!testPool) {
    testPool = createPool({
      connectionString,
      schema: 'emergency_mgmt',
      max: 10
    });
  }

  // Only run migrations once across all test files
  if (!migrationsRun) {
    // Drop all existing tables and types first (for clean test runs)
    const dropTablesResult = await testPool.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'emergency_mgmt'
    `);

    for (const row of dropTablesResult.rows) {
      await testPool.query(`DROP TABLE IF EXISTS "${row.tablename}" CASCADE`);
    }

    // Drop all custom types (enums) to avoid duplicates
    const dropTypesResult = await testPool.query(`
      SELECT typname
      FROM pg_type
      WHERE typtype = 'e' AND typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'emergency_mgmt')
    `);

    for (const row of dropTypesResult.rows) {
      await testPool.query(`DROP TYPE IF EXISTS "${row.typname}" CASCADE`);
    }

    // Run migrations
    const migrationsDir = join(process.cwd(), 'generated/api/migrations');
    const migrationFiles = readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of migrationFiles) {
      const sql = readFileSync(join(migrationsDir, file), 'utf-8');
      await testPool.query(sql);
    }

    migrationsRun = true;
  }
}

export async function teardownTestDatabase(): Promise<void> {
  if (testPool) {
    await testPool.end();
    testPool = null;
    migrationsRun = false;
  }
}

export async function cleanDatabase(): Promise<void> {
  // Initialize pool if not already created (globalSetup runs in separate process)
  if (!testPool) {
    const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
    const user = process.env.TEST_DATABASE_USER || 'postgres';
    const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
    const host = process.env.TEST_DATABASE_HOST || 'localhost';
    const port = process.env.TEST_DATABASE_PORT || '5432';
    const connectionString = `postgresql://${user}:${password}@${host}:${port}/${dbName}`;

    testPool = createPool({
      connectionString,
      schema: 'emergency_mgmt',
      max: 10
    });
  }

  // Get all table names (exclude migrations and system tables)
  const result = await testPool.query(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'emergency_mgmt'
      AND tablename NOT IN ('migrations')
      AND tablename NOT LIKE 'pg_%'
      AND tablename NOT LIKE 'sql_%'
    ORDER BY tablename DESC
  `);

  if (result.rows.length === 0) {
    return;
  }

  // Build comma-separated list of tables
  const tableList = result.rows
    .map(row => `"${row.tablename}"`)
    .join(', ');

  // Disable foreign key checks and truncate all tables in single statement
  await testPool.query('SET session_replication_role = replica;');
  await testPool.query(`TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`);
  await testPool.query('SET session_replication_role = DEFAULT;');
}

export function getTestPool(): DatabasePool {
  // Initialize pool if not already created (globalSetup runs in separate process)
  if (!testPool) {
    const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
    const user = process.env.TEST_DATABASE_USER || 'postgres';
    const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
    const host = process.env.TEST_DATABASE_HOST || 'localhost';
    const port = process.env.TEST_DATABASE_PORT || '5432';
    const connectionString = `postgresql://${user}:${password}@${host}:${port}/${dbName}`;

    testPool = createPool({
      connectionString,
      schema: 'emergency_mgmt',
      max: 10
    });
  }
  return testPool;
}

export async function withTransaction<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  if (!testPool) throw new Error('Test database not initialized');

  const client = await testPool.connect();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('ROLLBACK');
    return result;
  } finally {
    client.release();
  }
}
