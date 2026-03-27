/**
 * Scheduled Action Repository
 *
 * Persistence layer for scheduled actions with atomic claim operations.
 */

import type { Pool } from 'pg';
import type { ScheduledAction, ScheduledActionInput } from './types.js';

export class ScheduledActionRepository {
  constructor(private pool: Pool) {}

  /**
   * Atomically claim a batch of pending actions for processing.
   * Uses FOR UPDATE SKIP LOCKED to prevent contention between workers.
   */
  async claimBatch(
    workerId: string,
    batchSize: number
  ): Promise<ScheduledAction[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query<ScheduledAction>(
        `UPDATE scheduled_actions
         SET
           status = 'processing',
           locked_by = $1,
           locked_at = NOW()
         WHERE id IN (
           SELECT id FROM scheduled_actions
           WHERE scheduled_for <= NOW()
             AND status = 'pending'
           ORDER BY scheduled_for
           LIMIT $2
           FOR UPDATE SKIP LOCKED
         )
         RETURNING *`,
        [workerId, batchSize]
      );

      return result.rows;
    } finally {
      client.release();
    }
  }

  /**
   * Mark an action as successfully completed.
   */
  async markCompleted(id: string): Promise<void> {
    await this.pool.query(
      `UPDATE scheduled_actions
       SET
         status = 'completed',
         executed_at = NOW(),
         locked_by = NULL,
         locked_at = NULL
       WHERE id = $1`,
      [id]
    );
  }

  /**
   * Mark an action as failed and optionally schedule a retry.
   */
  async markFailed(
    id: string,
    error: string,
    maxAttempts: number,
    retryDelayMs: number
  ): Promise<void> {
    await this.pool.query(
      `UPDATE scheduled_actions
       SET
         status = CASE
           WHEN attempts >= $2 THEN 'failed'
           ELSE 'pending'
         END,
         attempts = attempts + 1,
         last_error = $3,
         locked_by = NULL,
         locked_at = NULL,
         scheduled_for = CASE
           WHEN attempts >= $2 THEN scheduled_for
           ELSE NOW() + ($4 || ' milliseconds')::INTERVAL
         END
       WHERE id = $1`,
      [id, maxAttempts, error, retryDelayMs]
    );
  }

  /**
   * Cancel all pending actions for a record/capability combination.
   */
  async cancel(recordId: string, capability: string): Promise<number> {
    const result = await this.pool.query(
      `UPDATE scheduled_actions
       SET status = 'cancelled'
       WHERE record_id = $1
         AND capability = $2
         AND status = 'pending'`,
      [recordId, capability]
    );
    return result.rowCount || 0;
  }

  /**
   * Cancel all pending actions for a record.
   */
  async cancelAll(recordId: string): Promise<number> {
    const result = await this.pool.query(
      `UPDATE scheduled_actions
       SET status = 'cancelled'
       WHERE record_id = $1 AND status = 'pending'`,
      [recordId]
    );
    return result.rowCount || 0;
  }

  /**
   * Cancel actions when transitioning between states.
   */
  async cancelForStateChange(
    recordId: string,
    _fromState: string,
    _toState: string
  ): Promise<number> {
    // Cancel all pending escalation and SLA checks when state changes
    const result = await this.pool.query(
      `UPDATE scheduled_actions
       SET status = 'cancelled'
       WHERE record_id = $1
         AND status = 'pending'
         AND action_type IN ('escalation_check', 'sla_check')`,
      [recordId]
    );
    return result.rowCount || 0;
  }

  /**
   * Schedule a new action.
   */
  async schedule(input: ScheduledActionInput): Promise<ScheduledAction> {
    const result = await this.pool.query<ScheduledAction>(
      `INSERT INTO scheduled_actions (
         tenant_id, record_id, entity_name, capability,
         action_type, scheduled_for, parameters
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        input.tenant_id,
        input.record_id,
        input.entity_name,
        input.capability,
        input.action_type,
        input.scheduled_for,
        JSON.stringify(input.parameters),
      ]
    );
    return result.rows[0];
  }

  /**
   * Release stale locks from crashed workers.
   */
  async releaseStale(lockTimeoutMs: number): Promise<number> {
    const result = await this.pool.query(
      `UPDATE scheduled_actions
       SET
         status = 'pending',
         locked_by = NULL,
         locked_at = NULL
       WHERE status = 'processing'
         AND locked_at < NOW() - ($1 || ' milliseconds')::INTERVAL`,
      [lockTimeoutMs]
    );
    return result.rowCount || 0;
  }

  /**
   * Get count of pending actions.
   */
  async getPendingCount(): Promise<number> {
    const result = await this.pool.query<{ count: string }>(
      `SELECT COUNT(*) as count FROM scheduled_actions WHERE status = 'pending'`
    );
    return parseInt(result.rows[0].count, 10);
  }

  /**
   * Get failed actions for monitoring.
   */
  async getFailedActions(limit: number = 100): Promise<ScheduledAction[]> {
    const result = await this.pool.query<ScheduledAction>(
      `SELECT * FROM scheduled_actions
       WHERE status = 'failed'
       ORDER BY scheduled_for DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }

  /**
   * Get actions by record ID.
   */
  async findByRecordId(recordId: string): Promise<ScheduledAction[]> {
    const result = await this.pool.query<ScheduledAction>(
      `SELECT * FROM scheduled_actions
       WHERE record_id = $1
       ORDER BY scheduled_for DESC`,
      [recordId]
    );
    return result.rows;
  }
}
