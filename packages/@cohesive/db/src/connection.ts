import { Pool } from 'pg';
import type { PoolConfig, DatabasePool, DatabaseQueryResult } from './types.js';

export function createPool(config: PoolConfig): DatabasePool {
  // Extract schema from config to set in connection options
  // NOTE: No spaces after commas - URL encoding breaks with spaces
  const searchPath = config.schema ? `${config.schema},platform,public` : 'public,platform';
  const options = `-c search_path=${searchPath}`;

  // Parse connection string to add options
  let connectionString = config.connectionString;
  if (connectionString.includes('?')) {
    connectionString += `&options=${encodeURIComponent(options)}`;
  } else {
    connectionString += `?options=${encodeURIComponent(options)}`;
  }

  const pool = new Pool({
    connectionString,
    max: config.max || 20,
  });

  return pool;
}

export async function query<T extends import('pg').QueryResultRow = any>(
  pool: DatabasePool,
  sql: string,
  params?: any[]
): Promise<DatabaseQueryResult<T>> {
  const client = await pool.connect();
  try {
    return await client.query<T>(sql, params);
  } finally {
    client.release();
  }
}
