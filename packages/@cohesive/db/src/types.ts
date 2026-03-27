import { Pool, QueryResult, QueryResultRow } from 'pg';

export interface PoolConfig {
  schema: string;
  connectionString: string;
  max?: number;
}

export type DatabasePool = Pool;
export type DatabaseQueryResult<T extends QueryResultRow = any> = QueryResult<T>;
