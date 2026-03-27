import { query, withTransaction } from './db.js';

export interface StoredRecord {
  id: string;
  entityName: string;
  namespace: string;
  state: string | null;
  data: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string | null;
  updatedBy: string | null;
}

interface RecordRow {
  id: string;
  entity_name: string;
  namespace: string;
  state: string | null;
  data: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
  created_by: string | null;
  updated_by: string | null;
}

function rowToStoredRecord(row: RecordRow): StoredRecord {
  return {
    id: row.id,
    entityName: row.entity_name,
    namespace: row.namespace,
    state: row.state,
    data: row.data,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    createdBy: row.created_by,
    updatedBy: row.updated_by,
  };
}

export interface CreateRecordInput {
  entityName: string;
  namespace: string;
  state?: string;
  data: Record<string, unknown>;
  createdBy?: string;
}

// Create a new record
export async function createRecord(input: CreateRecordInput): Promise<StoredRecord> {
  const result = await query<RecordRow>(
    `INSERT INTO records (entity_name, namespace, state, data, created_by, updated_by)
     VALUES ($1, $2, $3, $4, $5, $5)
     RETURNING *`,
    [input.entityName, input.namespace, input.state || null, JSON.stringify(input.data), input.createdBy || null]
  );

  return rowToStoredRecord(result.rows[0]);
}

// Get record by ID
export async function getRecordById(id: string): Promise<StoredRecord | null> {
  const result = await query<RecordRow>(
    'SELECT * FROM records WHERE id = $1',
    [id]
  );

  return result.rows[0] ? rowToStoredRecord(result.rows[0]) : null;
}

// Update record data
export async function updateRecord(
  id: string,
  data: Record<string, unknown>,
  updatedBy?: string
): Promise<StoredRecord | null> {
  const result = await query<RecordRow>(
    `UPDATE records
     SET data = $2, updated_at = NOW(), updated_by = $3
     WHERE id = $1
     RETURNING *`,
    [id, JSON.stringify(data), updatedBy || null]
  );

  return result.rows[0] ? rowToStoredRecord(result.rows[0]) : null;
}

// Update record state
export async function updateRecordState(
  id: string,
  state: string,
  updatedBy?: string
): Promise<StoredRecord | null> {
  const result = await query<RecordRow>(
    `UPDATE records
     SET state = $2, updated_at = NOW(), updated_by = $3
     WHERE id = $1
     RETURNING *`,
    [id, state, updatedBy || null]
  );

  return result.rows[0] ? rowToStoredRecord(result.rows[0]) : null;
}

// Update both data and state atomically
export async function updateRecordWithState(
  id: string,
  data: Record<string, unknown>,
  state: string,
  updatedBy?: string
): Promise<StoredRecord | null> {
  const result = await query<RecordRow>(
    `UPDATE records
     SET data = $2, state = $3, updated_at = NOW(), updated_by = $4
     WHERE id = $1
     RETURNING *`,
    [id, JSON.stringify(data), state, updatedBy || null]
  );

  return result.rows[0] ? rowToStoredRecord(result.rows[0]) : null;
}

export interface ListRecordsOptions {
  entityName?: string;
  namespace?: string;
  state?: string;
  limit?: number;
  offset?: number;
}

// List records with filtering
export async function listRecords(options: ListRecordsOptions = {}): Promise<StoredRecord[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (options.entityName) {
    conditions.push(`entity_name = $${paramIndex++}`);
    params.push(options.entityName);
  }

  if (options.namespace) {
    conditions.push(`namespace = $${paramIndex++}`);
    params.push(options.namespace);
  }

  if (options.state) {
    conditions.push(`state = $${paramIndex++}`);
    params.push(options.state);
  }

  let sql = 'SELECT * FROM records';
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY created_at DESC';

  if (options.limit) {
    sql += ` LIMIT $${paramIndex++}`;
    params.push(options.limit);
  }

  if (options.offset) {
    sql += ` OFFSET $${paramIndex++}`;
    params.push(options.offset);
  }

  const result = await query<RecordRow>(sql, params);
  return result.rows.map(rowToStoredRecord);
}

// Count records with filtering
export async function countRecords(options: Omit<ListRecordsOptions, 'limit' | 'offset'> = {}): Promise<number> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (options.entityName) {
    conditions.push(`entity_name = $${paramIndex++}`);
    params.push(options.entityName);
  }

  if (options.namespace) {
    conditions.push(`namespace = $${paramIndex++}`);
    params.push(options.namespace);
  }

  if (options.state) {
    conditions.push(`state = $${paramIndex++}`);
    params.push(options.state);
  }

  let sql = 'SELECT COUNT(*) as count FROM records';
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  const result = await query<{ count: string }>(sql, params);
  return parseInt(result.rows[0].count, 10);
}

// Delete a record
export async function deleteRecord(id: string): Promise<void> {
  await query('DELETE FROM records WHERE id = $1', [id]);
}

// Query records by JSONB field
export async function queryRecordsByField(
  entityName: string,
  namespace: string,
  fieldPath: string,
  value: unknown
): Promise<StoredRecord[]> {
  const result = await query<RecordRow>(
    `SELECT * FROM records
     WHERE entity_name = $1 AND namespace = $2 AND data->$3 = $4
     ORDER BY created_at DESC`,
    [entityName, namespace, fieldPath, JSON.stringify(value)]
  );

  return result.rows.map(rowToStoredRecord);
}
