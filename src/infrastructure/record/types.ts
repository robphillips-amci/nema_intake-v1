/**
 * Record Types
 *
 * Core types for entity records with system fields.
 */

export interface RecordData {
  id: string;
  entity_name: string;
  namespace: string;

  // System fields
  sys_version: number;
  sys_state: string;
  sys_created_at: Date;
  sys_created_by: string;
  sys_updated_at: Date;
  sys_updated_by: string;

  // Domain + capability fields stored as JSONB
  data: Record<string, unknown>;

  // Index signature for dynamic property access
  [key: string]: unknown;
}

export interface RecordCreateInput {
  id?: string;
  entity_name: string;
  namespace: string;
  sys_state?: string;
  data?: Record<string, unknown>;
}

export interface RecordUpdateOptions {
  /** For optimistic locking - update will fail if version doesn't match */
  expectedVersion?: number;
}

export interface RecordQuery {
  entity_name?: string;
  namespace?: string;
  sys_state?: string;
  /** JSONB field conditions */
  data?: Record<string, unknown>;
  /** Pagination */
  limit?: number;
  offset?: number;
  /** Sorting */
  orderBy?: string;
  orderDir?: 'asc' | 'desc';
}

export interface RecordPage {
  records: RecordData[];
  total: number;
  limit: number;
  offset: number;
}
