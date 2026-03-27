import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

// Database connection pool
let pool: pg.Pool | null = null;

export interface DatabaseConfig {
  connectionString?: string;
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  max?: number;
  idleTimeoutMillis?: number;
}

// Initialize database connection pool
export function initializeDatabase(config?: DatabaseConfig): pg.Pool {
  if (pool) {
    return pool;
  }

  const connectionString = config?.connectionString || process.env.DATABASE_URL;

  if (connectionString) {
    pool = new Pool({
      connectionString,
      max: config?.max || 20,
      idleTimeoutMillis: config?.idleTimeoutMillis || 30000,
    });
  } else {
    pool = new Pool({
      host: config?.host || process.env.DB_HOST || 'localhost',
      port: config?.port || parseInt(process.env.DB_PORT || '5432'),
      database: config?.database || process.env.DB_NAME || 'cohesive',
      user: config?.user || process.env.DB_USER || 'cohesive',
      password: config?.password || process.env.DB_PASSWORD || 'cohesive_dev',
      max: config?.max || 20,
      idleTimeoutMillis: config?.idleTimeoutMillis || 30000,
    });
  }

  // Log connection errors
  pool.on('error', (err) => {
    console.error('Unexpected database pool error:', err);
  });

  return pool;
}

// Get the database pool (initializes if needed)
export function getPool(): pg.Pool {
  if (!pool) {
    return initializeDatabase();
  }
  return pool;
}

// Execute a query
export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<pg.QueryResult<T>> {
  const client = getPool();
  const start = Date.now();
  const result = await client.query<T>(text, params);
  const duration = Date.now() - start;

  if (process.env.LOG_LEVEL === 'debug') {
    console.log('Executed query', { text: text.substring(0, 100), duration, rows: result.rowCount });
  }

  return result;
}

// Execute a query with a transaction
export async function withTransaction<T>(
  callback: (client: pg.PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// Close the database pool
export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

// Health check
export async function healthCheck(): Promise<boolean> {
  try {
    const result = await query('SELECT 1 as health');
    return result.rows[0]?.health === 1;
  } catch {
    return false;
  }
}
