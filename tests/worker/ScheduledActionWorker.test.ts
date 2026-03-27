import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  ScheduledActionWorker,
  WorkerDependencies,
  LoggingActionExecutor,
} from '../../src/infrastructure/worker/ScheduledActionWorker.js';
import type { ScheduledActionRepository } from '../../src/infrastructure/worker/ScheduledActionRepository.js';
import type { ScheduledAction } from '../../src/infrastructure/worker/types.js';
import { TEST_TENANT } from '../../src/core/context/TestContext.js';

describe('ScheduledActionWorker', () => {
  let worker: ScheduledActionWorker;
  let mockDeps: WorkerDependencies;
  let claimedActions: ScheduledAction[];

  const createTestAction = (
    overrides: Partial<ScheduledAction> = {}
  ): ScheduledAction => ({
    id: 'action-1',
    tenant_id: 'tenant-1',
    record_id: 'record-1',
    entity_name: 'ResourceRequest',
    capability: 'escalation',
    action_type: 'escalation_check',
    scheduled_for: new Date(),
    parameters: {},
    status: 'pending',
    locked_by: null,
    locked_at: null,
    attempts: 0,
    last_error: null,
    created_at: new Date(),
    executed_at: null,
    ...overrides,
  });

  beforeEach(() => {
    claimedActions = [];

    mockDeps = {
      actionRepo: {
        claimBatch: vi.fn().mockImplementation(async () => {
          const actions = claimedActions;
          claimedActions = []; // Clear after claiming
          return actions;
        }),
        markCompleted: vi.fn().mockResolvedValue(undefined),
        markFailed: vi.fn().mockResolvedValue(undefined),
        releaseStale: vi.fn().mockResolvedValue(0),
        schedule: vi.fn(),
        cancel: vi.fn(),
        cancelAll: vi.fn(),
        cancelForStateChange: vi.fn(),
        getPendingCount: vi.fn(),
        getFailedActions: vi.fn(),
        findByRecordId: vi.fn(),
      } as unknown as ScheduledActionRepository,

      manifestLoader: {
        load: vi.fn().mockResolvedValue({
          entity: 'ResourceRequest',
          capabilities: [],
        }),
        exists: vi.fn().mockResolvedValue(true),
        reload: vi.fn(),
        invalidate: vi.fn(),
        invalidateAll: vi.fn(),
        getStats: vi.fn(),
      } as any,

      recordLoader: vi.fn().mockResolvedValue({
        id: 'record-1',
        entity_name: 'ResourceRequest',
        namespace: 'test',
        sys_version: 1,
        sys_state: 'submitted',
        sys_created_at: new Date(),
        sys_created_by: 'user-1',
        sys_updated_at: new Date(),
        sys_updated_by: 'user-1',
        data: {},
      }),

      tenantLoader: vi.fn().mockResolvedValue(TEST_TENANT),

      actionExecutor: {
        executeEscalationCheck: vi.fn().mockResolvedValue(undefined),
        executeSlaCheck: vi.fn().mockResolvedValue(undefined),
      },
    };

    worker = new ScheduledActionWorker(mockDeps, {
      pollIntervalMs: 10, // Fast for tests
      batchSize: 10,
    });
  });

  afterEach(() => {
    worker.stop();
  });

  describe('start/stop', () => {
    it('starts and stops the worker', async () => {
      expect(worker.isRunning()).toBe(false);

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 30));

      expect(worker.isRunning()).toBe(true);

      worker.stop();
      await workerPromise;

      expect(worker.isRunning()).toBe(false);
    });

    it('throws if already running', async () => {
      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 20));

      await expect(worker.start()).rejects.toThrow('Worker already running');

      worker.stop();
      await workerPromise;
    });
  });

  describe('action processing', () => {
    it('processes pending actions', async () => {
      claimedActions = [createTestAction()];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(mockDeps.actionRepo.claimBatch).toHaveBeenCalled();
      expect(mockDeps.actionRepo.markCompleted).toHaveBeenCalledWith('action-1');
    });

    it('executes escalation check action', async () => {
      claimedActions = [
        createTestAction({ action_type: 'escalation_check' }),
      ];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(
        mockDeps.actionExecutor?.executeEscalationCheck
      ).toHaveBeenCalled();
    });

    it('executes SLA check action', async () => {
      claimedActions = [
        createTestAction({ action_type: 'sla_check', capability: 'sla' }),
      ];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(mockDeps.actionExecutor?.executeSlaCheck).toHaveBeenCalled();
    });

    it('handles unknown action type', async () => {
      claimedActions = [createTestAction({ action_type: 'unknown_action' })];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(mockDeps.actionRepo.markFailed).toHaveBeenCalled();
      const failCall = vi.mocked(mockDeps.actionRepo.markFailed).mock.calls[0];
      expect(failCall[1]).toContain('Unknown action type');
    });
  });

  describe('failure handling', () => {
    it('marks action as failed when record not found', async () => {
      claimedActions = [createTestAction({ record_id: 'nonexistent' })];
      mockDeps.recordLoader = vi.fn().mockResolvedValue(null);

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(mockDeps.actionRepo.markFailed).toHaveBeenCalled();
    });

    it('marks action as failed when executor throws', async () => {
      claimedActions = [createTestAction()];
      mockDeps.actionExecutor!.executeEscalationCheck = vi
        .fn()
        .mockRejectedValue(new Error('Executor error'));

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(mockDeps.actionRepo.markFailed).toHaveBeenCalled();
    });
  });

  describe('stale lock release', () => {
    it('releases stale locks on each iteration', async () => {
      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(mockDeps.actionRepo.releaseStale).toHaveBeenCalled();
    });

    it('logs when stale locks are released', async () => {
      vi.mocked(mockDeps.actionRepo.releaseStale).mockResolvedValue(2);
      const consoleSpy = vi.spyOn(console, 'log');

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 30));
      worker.stop();
      await workerPromise;

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Released 2 stale locks')
      );
    });
  });

  describe('statistics', () => {
    it('tracks processed actions', async () => {
      claimedActions = [createTestAction()];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      const stats = worker.getStats();
      expect(stats.processed).toBe(1);
      expect(stats.succeeded).toBe(1);
      expect(stats.failed).toBe(0);
    });

    it('tracks failed actions', async () => {
      claimedActions = [createTestAction()];
      mockDeps.recordLoader = vi.fn().mockResolvedValue(null);

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      const stats = worker.getStats();
      expect(stats.processed).toBe(1);
      expect(stats.succeeded).toBe(0);
      expect(stats.failed).toBe(1);
    });

    it('resets statistics', async () => {
      claimedActions = [createTestAction()];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      expect(worker.getStats().processed).toBe(1);

      worker.resetStats();

      expect(worker.getStats().processed).toBe(0);
    });

    it('includes instance ID in stats', () => {
      const customWorker = new ScheduledActionWorker(mockDeps, {
        instanceId: 'custom-worker-id',
      });
      const stats = customWorker.getStats();
      expect(stats.instanceId).toBe('custom-worker-id');
    });
  });

  describe('batch processing', () => {
    it('processes multiple actions in a batch', async () => {
      claimedActions = [
        createTestAction({ id: 'action-1' }),
        createTestAction({ id: 'action-2' }),
        createTestAction({ id: 'action-3' }),
      ];

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      const stats = worker.getStats();
      expect(stats.processed).toBe(3);
      expect(stats.succeeded).toBe(3);
    });

    it('continues processing after partial failure', async () => {
      claimedActions = [
        createTestAction({ id: 'action-1' }),
        createTestAction({ id: 'action-2', record_id: 'nonexistent' }),
        createTestAction({ id: 'action-3' }),
      ];

      // First and third calls succeed, second fails
      mockDeps.recordLoader = vi
        .fn()
        .mockResolvedValueOnce({
          id: 'record-1',
          entity_name: 'ResourceRequest',
          namespace: 'test',
          sys_version: 1,
          sys_state: 'submitted',
          sys_created_at: new Date(),
          sys_created_by: 'user-1',
          sys_updated_at: new Date(),
          sys_updated_by: 'user-1',
          data: {},
        })
        .mockResolvedValueOnce(null) // action-2 fails
        .mockResolvedValueOnce({
          id: 'record-3',
          entity_name: 'ResourceRequest',
          namespace: 'test',
          sys_version: 1,
          sys_state: 'submitted',
          sys_created_at: new Date(),
          sys_created_by: 'user-1',
          sys_updated_at: new Date(),
          sys_updated_by: 'user-1',
          data: {},
        });

      const workerPromise = worker.start();
      await new Promise((resolve) => setTimeout(resolve, 50));
      worker.stop();
      await workerPromise;

      const stats = worker.getStats();
      expect(stats.processed).toBe(3);
      expect(stats.succeeded).toBe(2);
      expect(stats.failed).toBe(1);
    });
  });
});

describe('LoggingActionExecutor', () => {
  let executor: LoggingActionExecutor;
  let consoleSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    executor = new LoggingActionExecutor();
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('logs escalation check', async () => {
    await executor.executeEscalationCheck(
      { entity_name: 'Test' } as any,
      { id: 'record-1' } as any,
      {}
    );

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[Escalation]')
    );
  });

  it('logs SLA check', async () => {
    await executor.executeSlaCheck(
      { entity_name: 'Test' } as any,
      { id: 'record-1' } as any,
      {}
    );

    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('[SLA]'));
  });
});
