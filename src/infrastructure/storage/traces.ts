import { query } from './db.js';
import type { ExecutionTrace, TraceEntry } from '../../core/schema/trace.js';

export interface StoredTrace {
  id: string;
  recordId: string | null;
  entityName: string;
  namespace: string;
  event: string;
  timestamp: Date;
  entries: TraceEntry[];
  durationMs: number | null;
  userId: string | null;
  summary: string | null;
}

interface TraceRow {
  id: string;
  record_id: string | null;
  entity_name: string;
  namespace: string;
  event: string;
  timestamp: Date;
  entries: TraceEntry[];
  duration_ms: number | null;
  user_id: string | null;
  summary: string | null;
}

function rowToStoredTrace(row: TraceRow): StoredTrace {
  return {
    id: row.id,
    recordId: row.record_id,
    entityName: row.entity_name,
    namespace: row.namespace,
    event: row.event,
    timestamp: row.timestamp,
    entries: row.entries,
    durationMs: row.duration_ms,
    userId: row.user_id,
    summary: row.summary,
  };
}

// Save an execution trace
export async function saveTrace(trace: ExecutionTrace): Promise<StoredTrace> {
  const result = await query<TraceRow>(
    `INSERT INTO traces (id, record_id, entity_name, namespace, event, timestamp, entries, duration_ms, user_id, summary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      trace.id,
      trace.recordId,
      trace.entityName,
      trace.namespace,
      trace.event,
      trace.timestamp,
      JSON.stringify(trace.entries),
      trace.durationMs || null,
      trace.userId || null,
      trace.summary || null,
    ]
  );

  return rowToStoredTrace(result.rows[0]);
}

// Get trace by ID
export async function getTraceById(id: string): Promise<StoredTrace | null> {
  const result = await query<TraceRow>(
    'SELECT * FROM traces WHERE id = $1',
    [id]
  );

  return result.rows[0] ? rowToStoredTrace(result.rows[0]) : null;
}

// Get traces for a record
export async function getTracesForRecord(
  recordId: string,
  options?: { limit?: number; offset?: number }
): Promise<StoredTrace[]> {
  let sql = 'SELECT * FROM traces WHERE record_id = $1 ORDER BY timestamp DESC';
  const params: unknown[] = [recordId];

  if (options?.limit) {
    sql += ` LIMIT $2`;
    params.push(options.limit);

    if (options.offset) {
      sql += ` OFFSET $3`;
      params.push(options.offset);
    }
  }

  const result = await query<TraceRow>(sql, params);
  return result.rows.map(rowToStoredTrace);
}

export interface ListTracesOptions {
  entityName?: string;
  namespace?: string;
  event?: string;
  userId?: string;
  startTime?: Date;
  endTime?: Date;
  limit?: number;
  offset?: number;
}

// List traces with filtering
export async function listTraces(options: ListTracesOptions = {}): Promise<StoredTrace[]> {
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

  if (options.event) {
    conditions.push(`event = $${paramIndex++}`);
    params.push(options.event);
  }

  if (options.userId) {
    conditions.push(`user_id = $${paramIndex++}`);
    params.push(options.userId);
  }

  if (options.startTime) {
    conditions.push(`timestamp >= $${paramIndex++}`);
    params.push(options.startTime);
  }

  if (options.endTime) {
    conditions.push(`timestamp <= $${paramIndex++}`);
    params.push(options.endTime);
  }

  let sql = 'SELECT * FROM traces';
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY timestamp DESC';

  if (options.limit) {
    sql += ` LIMIT $${paramIndex++}`;
    params.push(options.limit);
  }

  if (options.offset) {
    sql += ` OFFSET $${paramIndex++}`;
    params.push(options.offset);
  }

  const result = await query<TraceRow>(sql, params);
  return result.rows.map(rowToStoredTrace);
}

// Search traces by capability
export async function findTracesByCapability(
  capability: string,
  options?: { entityName?: string; limit?: number }
): Promise<StoredTrace[]> {
  let sql = `
    SELECT * FROM traces
    WHERE entries @> $1::jsonb
  `;
  const params: unknown[] = [JSON.stringify([{ capability }])];
  let paramIndex = 2;

  if (options?.entityName) {
    sql += ` AND entity_name = $${paramIndex++}`;
    params.push(options.entityName);
  }

  sql += ' ORDER BY timestamp DESC';

  if (options?.limit) {
    sql += ` LIMIT $${paramIndex++}`;
    params.push(options.limit);
  }

  const result = await query<TraceRow>(sql, params);
  return result.rows.map(rowToStoredTrace);
}

// Get trace entries where a specific capability was skipped (for debugging)
export async function findSkippedCapabilityTraces(
  capability: string,
  entityName: string
): Promise<StoredTrace[]> {
  const result = await query<TraceRow>(
    `SELECT * FROM traces
     WHERE entity_name = $1
       AND entries @> $2::jsonb
     ORDER BY timestamp DESC
     LIMIT 100`,
    [
      entityName,
      JSON.stringify([{ capability, type: 'capability_skipped' }]),
    ]
  );

  return result.rows.map(rowToStoredTrace);
}

// Delete traces older than a given date
export async function deleteOldTraces(olderThan: Date): Promise<number> {
  const result = await query(
    'DELETE FROM traces WHERE timestamp < $1',
    [olderThan]
  );

  return result.rowCount || 0;
}
