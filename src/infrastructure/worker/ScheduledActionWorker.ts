/**
 * Scheduled Action Worker
 *
 * Background worker that processes scheduled actions (escalations, SLA checks).
 */

import type { ScheduledActionRepository } from './ScheduledActionRepository.js';
import type {
  ScheduledAction,
  WorkerConfig,
  WorkerStats,
} from './types.js';
import { DEFAULT_WORKER_CONFIG } from './types.js';
import { runWithContext } from '../../core/context/ContextStorage.js';
import type { TenantContext } from '../../core/context/RequestContext.js';
import { createSystemContext } from '../../core/context/RequestContext.js';
import type { CachedManifestLoader } from '../cache/CachedManifestLoader.js';
import type { RecordData } from '../record/types.js';

/**
 * Dependencies required by the worker.
 */
export interface WorkerDependencies {
  actionRepo: ScheduledActionRepository;
  manifestLoader: CachedManifestLoader;
  recordLoader: (entityName: string, recordId: string) => Promise<RecordData | null>;
  tenantLoader: (tenantId: string) => Promise<TenantContext>;
  actionExecutor?: ActionExecutor;
}

/**
 * Interface for executing capability actions.
 */
export interface ActionExecutor {
  executeEscalationCheck(
    action: ScheduledAction,
    record: RecordData,
    manifest: unknown
  ): Promise<void>;

  executeSlaCheck(
    action: ScheduledAction,
    record: RecordData,
    manifest: unknown
  ): Promise<void>;
}

/**
 * Default action executor that logs actions (for testing/development).
 */
export class LoggingActionExecutor implements ActionExecutor {
  async executeEscalationCheck(
    action: ScheduledAction,
    record: RecordData,
    _manifest: unknown
  ): Promise<void> {
    console.log(
      `[Escalation] Record ${record.id} (${action.entity_name}) escalation check triggered`
    );
  }

  async executeSlaCheck(
    action: ScheduledAction,
    record: RecordData,
    _manifest: unknown
  ): Promise<void> {
    console.log(
      `[SLA] Record ${record.id} (${action.entity_name}) SLA check triggered`
    );
  }
}

/**
 * Background worker for processing scheduled actions.
 */
export class ScheduledActionWorker {
  private running = false;
  private config: WorkerConfig;
  private deps: WorkerDependencies;
  private stats: WorkerStats;

  constructor(deps: WorkerDependencies, config: Partial<WorkerConfig> = {}) {
    this.deps = deps;
    this.config = { ...DEFAULT_WORKER_CONFIG, ...config };
    this.stats = {
      instanceId: this.config.instanceId,
      processed: 0,
      succeeded: 0,
      failed: 0,
      errors: 0,
    };
  }

  /**
   * Start the worker loop.
   */
  async start(): Promise<void> {
    if (this.running) {
      throw new Error('Worker already running');
    }

    this.running = true;
    console.log(`Worker ${this.config.instanceId} starting...`);

    while (this.running) {
      try {
        // Release any stale locks from crashed workers
        const released = await this.deps.actionRepo.releaseStale(
          this.config.lockTimeoutMs
        );
        if (released > 0) {
          console.log(`Released ${released} stale locks`);
        }

        // Process a batch
        await this.processBatch();
      } catch (error) {
        console.error('Worker error:', error);
        this.stats.errors++;
      }

      // Wait before next poll
      await this.sleep(this.config.pollIntervalMs);
    }

    console.log(`Worker ${this.config.instanceId} stopped`);
  }

  /**
   * Stop the worker gracefully.
   */
  stop(): void {
    this.running = false;
  }

  /**
   * Check if the worker is running.
   */
  isRunning(): boolean {
    return this.running;
  }

  /**
   * Get current worker statistics.
   */
  getStats(): WorkerStats {
    return { ...this.stats };
  }

  /**
   * Reset statistics (useful for testing).
   */
  resetStats(): void {
    this.stats = {
      instanceId: this.config.instanceId,
      processed: 0,
      succeeded: 0,
      failed: 0,
      errors: 0,
    };
  }

  private async processBatch(): Promise<void> {
    const actions = await this.deps.actionRepo.claimBatch(
      this.config.instanceId,
      this.config.batchSize
    );

    if (actions.length === 0) {
      return;
    }

    console.log(`Processing ${actions.length} actions...`);

    for (const action of actions) {
      await this.processAction(action);
    }
  }

  private async processAction(action: ScheduledAction): Promise<void> {
    this.stats.processed++;

    try {
      // Load tenant context
      const tenant = await this.deps.tenantLoader(action.tenant_id);
      const ctx = createSystemContext(tenant);

      await runWithContext(ctx, async () => {
        // Load record
        const record = await this.deps.recordLoader(
          action.entity_name,
          action.record_id
        );

        if (!record) {
          throw new Error(`Record ${action.record_id} not found`);
        }

        // Load manifest
        const manifest = await this.deps.manifestLoader.load(action.entity_name);

        // Execute the capability action
        await this.executeCapabilityAction(action, record, manifest);
      });

      // Mark success
      await this.deps.actionRepo.markCompleted(action.id);
      this.stats.succeeded++;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error(`Action ${action.id} failed:`, errorMessage);

      await this.deps.actionRepo.markFailed(
        action.id,
        errorMessage,
        this.config.maxAttempts,
        this.config.retryDelayMs
      );
      this.stats.failed++;
    }
  }

  private async executeCapabilityAction(
    action: ScheduledAction,
    record: RecordData,
    manifest: unknown
  ): Promise<void> {
    const executor = this.deps.actionExecutor || new LoggingActionExecutor();

    switch (action.action_type) {
      case 'escalation_check':
        await executor.executeEscalationCheck(action, record, manifest);
        break;

      case 'sla_check':
        await executor.executeSlaCheck(action, record, manifest);
        break;

      default:
        throw new Error(`Unknown action type: ${action.action_type}`);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
