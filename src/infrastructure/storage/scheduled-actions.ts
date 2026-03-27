import { query } from './db.js';

export type ActionStatus = 'pending' | 'executed' | 'failed' | 'cancelled';

export interface StoredScheduledAction {
  id: string;
  recordId: string | null;
  capability: string;
  actionType: string;
  scheduledFor: Date;
  parameters: Record<string, unknown>;
  status: ActionStatus;
  createdAt: Date;
  executedAt: Date | null;
  error: string | null;
}

interface ActionRow {
  id: string;
  record_id: string | null;
  capability: string;
  action_type: string;
  scheduled_for: Date;
  parameters: Record<string, unknown>;
  status: string;
  created_at: Date;
  executed_at: Date | null;
  error: string | null;
}

function rowToStoredAction(row: ActionRow): StoredScheduledAction {
  return {
    id: row.id,
    recordId: row.record_id,
    capability: row.capability,
    actionType: row.action_type,
    scheduledFor: row.scheduled_for,
    parameters: row.parameters,
    status: row.status as ActionStatus,
    createdAt: row.created_at,
    executedAt: row.executed_at,
    error: row.error,
  };
}

export interface CreateScheduledActionInput {
  recordId: string;
  capability: string;
  actionType: string;
  scheduledFor: Date;
  parameters?: Record<string, unknown>;
}

// Schedule an action
export async function scheduleAction(input: CreateScheduledActionInput): Promise<StoredScheduledAction> {
  const result = await query<ActionRow>(
    `INSERT INTO scheduled_actions (record_id, capability, action_type, scheduled_for, parameters)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      input.recordId,
      input.capability,
      input.actionType,
      input.scheduledFor,
      JSON.stringify(input.parameters || {}),
    ]
  );

  return rowToStoredAction(result.rows[0]);
}

// Get pending actions that are due
export async function getPendingActions(beforeTime?: Date): Promise<StoredScheduledAction[]> {
  const cutoff = beforeTime || new Date();

  const result = await query<ActionRow>(
    `SELECT * FROM scheduled_actions
     WHERE status = 'pending' AND scheduled_for <= $1
     ORDER BY scheduled_for ASC`,
    [cutoff]
  );

  return result.rows.map(rowToStoredAction);
}

// Get actions for a record
export async function getActionsForRecord(recordId: string): Promise<StoredScheduledAction[]> {
  const result = await query<ActionRow>(
    `SELECT * FROM scheduled_actions
     WHERE record_id = $1
     ORDER BY scheduled_for DESC`,
    [recordId]
  );

  return result.rows.map(rowToStoredAction);
}

// Mark action as executed
export async function markActionExecuted(id: string): Promise<StoredScheduledAction | null> {
  const result = await query<ActionRow>(
    `UPDATE scheduled_actions
     SET status = 'executed', executed_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0] ? rowToStoredAction(result.rows[0]) : null;
}

// Mark action as failed
export async function markActionFailed(id: string, error: string): Promise<StoredScheduledAction | null> {
  const result = await query<ActionRow>(
    `UPDATE scheduled_actions
     SET status = 'failed', executed_at = NOW(), error = $2
     WHERE id = $1
     RETURNING *`,
    [id, error]
  );

  return result.rows[0] ? rowToStoredAction(result.rows[0]) : null;
}

// Cancel a pending action
export async function cancelAction(id: string): Promise<StoredScheduledAction | null> {
  const result = await query<ActionRow>(
    `UPDATE scheduled_actions
     SET status = 'cancelled'
     WHERE id = $1 AND status = 'pending'
     RETURNING *`,
    [id]
  );

  return result.rows[0] ? rowToStoredAction(result.rows[0]) : null;
}

// Cancel all pending actions for a record
export async function cancelActionsForRecord(recordId: string): Promise<number> {
  const result = await query(
    `UPDATE scheduled_actions
     SET status = 'cancelled'
     WHERE record_id = $1 AND status = 'pending'`,
    [recordId]
  );

  return result.rowCount || 0;
}

// Delete old executed/failed actions
export async function deleteOldActions(olderThan: Date): Promise<number> {
  const result = await query(
    `DELETE FROM scheduled_actions
     WHERE status IN ('executed', 'failed', 'cancelled')
       AND created_at < $1`,
    [olderThan]
  );

  return result.rowCount || 0;
}
