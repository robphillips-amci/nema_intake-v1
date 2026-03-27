// ✅ GENERATED ONCE - You own this file
import { createPool as createDbPool } from '@cohesive/db';

export function createPool() {
  // Prefer TEST_* vars for test environment
  // NEMA uses port 5433 as per docker-compose.yml
  const host = process.env.TEST_DATABASE_HOST || process.env.DB_HOST || 'localhost';
  const port = process.env.TEST_DATABASE_PORT || process.env.DB_PORT || '5433';
  const database = process.env.TEST_DATABASE_NAME || process.env.DB_NAME || 'cohesive';
  const user = process.env.TEST_DATABASE_USER || process.env.DB_USER || 'postgres';
  const password = process.env.TEST_DATABASE_PASSWORD || process.env.DB_PASSWORD || 'postgres';

  const connectionString = `postgresql://${user}:${password}@${host}:${port}/${database}`;

  return createDbPool({
    connectionString,
    schema: 'nema',
    max: 20
  });
}

// Export singleton pool instance for use across the app
export const pool = createPool();
