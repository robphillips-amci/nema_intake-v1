/**
 * Worker Types
 *
 * Types for scheduled actions and background worker configuration.
 */

export interface ScheduledAction {
  id: string;
  tenant_id: string;
  record_id: string;
  entity_name: string;
  capability: string;
  action_type: string;
  scheduled_for: Date;
  parameters: Record<string, unknown>;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  locked_by: string | null;
  locked_at: Date | null;
  attempts: number;
  last_error: string | null;
  created_at: Date;
  executed_at: Date | null;
}

export interface ScheduledActionInput {
  tenant_id: string;
  record_id: string;
  entity_name: string;
  capability: string;
  action_type: string;
  scheduled_for: Date;
  parameters: Record<string, unknown>;
}

export interface WorkerConfig {
  /** Unique identifier for this worker instance */
  instanceId: string;
  /** Number of actions to claim per batch */
  batchSize: number;
  /** Interval between polling for actions (ms) */
  pollIntervalMs: number;
  /** Maximum retry attempts before marking as failed */
  maxAttempts: number;
  /** Delay between retry attempts (ms) */
  retryDelayMs: number;
  /** Timeout for stale lock detection (ms) */
  lockTimeoutMs: number;
}

export const DEFAULT_WORKER_CONFIG: WorkerConfig = {
  instanceId: `worker-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
  batchSize: 100,
  pollIntervalMs: 1000,
  maxAttempts: 3,
  retryDelayMs: 5 * 60 * 1000, // 5 minutes
  lockTimeoutMs: 5 * 60 * 1000, // 5 minutes
};

export interface WorkerStats {
  instanceId: string;
  processed: number;
  succeeded: number;
  failed: number;
  errors: number;
}
