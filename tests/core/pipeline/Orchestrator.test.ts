import { describe, it, expect, beforeEach } from 'vitest';
import { Orchestrator } from '../../../src/core/pipeline/Orchestrator.js';
import type { AIR } from '../../../src/core/air/types.js';

describe('Pipeline Orchestrator', () => {
  let orchestrator: Orchestrator;

  beforeEach(() => {
    orchestrator = new Orchestrator();
  });

  describe('Pipeline Creation', () => {
    it('should create a pipeline with initial state', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');

      const state = orchestrator.getState(id);
      expect(state.id).toBe(id);
      expect(state.stage).toBe('planning');
      expect(state.userRequest).toBe('Create shelter entity');
      expect(state.requestedBy).toBe('user-1');
      expect(state.requiresReview).toBe(true); // Default
    });

    it('should generate unique pipeline IDs', async () => {
      const id1 = await orchestrator.startPipeline('Request 1', 'user-1');
      const id2 = await orchestrator.startPipeline('Request 2', 'user-1');

      expect(id1).not.toBe(id2);
    });

    it('should throw on unknown pipeline', () => {
      expect(() => orchestrator.getState('nonexistent')).toThrow('Pipeline not found');
    });
  });

  describe('Stage Transitions', () => {
    it('should enforce stage order', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');

      // Cannot skip to implementation without AIR
      await expect(
        orchestrator.submitManifest(id, {} as any, 'implementer')
      ).rejects.toThrow('Invalid stage transition');
    });

    it('should enforce agent roles', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');

      // Implementer cannot submit AIR
      await expect(
        orchestrator.submitAIR(id, {} as any, 'implementer')
      ).rejects.toThrow('Wrong agent');
    });

    it('should complete happy path', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');

      // Planning
      await orchestrator.submitAIR(
        id,
        {
          version: '1.0',
          intent: { action: 'create_entity', description: 'Test' },
          entity: {
            name: 'Test',
            namespace: 'test',
            description: 'Test',
            fields: [],
          },
          requestedBy: 'user-1',
          requestedAt: new Date().toISOString(),
          reasoning: 'Test',
        } as AIR,
        'planner'
      );

      expect(orchestrator.getState(id).stage).toBe('intent_validation');

      // Intent validation
      await orchestrator.submitIntentValidation(
        id,
        {
          valid: true,
          checks: [],
          summary: 'OK',
        },
        'validator'
      );

      expect(orchestrator.getState(id).stage).toBe('implementation');

      // Implementation
      await orchestrator.submitManifest(
        id,
        {
          entity: 'Test',
          fields: [],
          lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
        } as any,
        'implementer'
      );

      expect(orchestrator.getState(id).stage).toBe('output_validation');

      // Output validation
      await orchestrator.submitOutputValidation(
        id,
        {
          valid: true,
          checks: [],
          summary: 'OK',
        },
        'validator'
      );

      expect(orchestrator.getState(id).stage).toBe('review');

      // Review
      await orchestrator.submitReviewApproval(id, {
        approvedBy: 'admin',
        approvedAt: new Date(),
      });

      expect(orchestrator.getState(id).stage).toBe('execution');

      // Execution
      await orchestrator.submitDeploymentResult(
        id,
        {
          success: true,
          entityName: 'Test',
        },
        'executor'
      );

      expect(orchestrator.getState(id).stage).toBe('complete');
    });

    it('should reject on validation failure', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');

      await orchestrator.submitAIR(id, {} as any, 'planner');

      await orchestrator.submitIntentValidation(
        id,
        {
          valid: false,
          checks: [
            { name: 'test', passed: false, message: 'Failed', severity: 'error' },
          ],
          summary: 'Validation failed',
        },
        'validator'
      );

      expect(orchestrator.getState(id).stage).toBe('rejected');
      expect(orchestrator.getState(id).rejectionReason).toBe('Validation failed');
    });

    it('should reject on human review rejection', async () => {
      const id = await orchestrator.startPipeline('Create entity', 'user-1');

      // Progress to review stage
      await orchestrator.submitAIR(id, {} as any, 'planner');
      await orchestrator.submitIntentValidation(
        id,
        { valid: true, checks: [], summary: 'OK' },
        'validator'
      );
      await orchestrator.submitManifest(id, {} as any, 'implementer');
      await orchestrator.submitOutputValidation(
        id,
        { valid: true, checks: [], summary: 'OK' },
        'validator'
      );

      expect(orchestrator.getState(id).stage).toBe('review');

      // Human rejects
      await orchestrator.submitReviewRejection(
        id,
        'admin',
        'Entity name not clear enough'
      );

      expect(orchestrator.getState(id).stage).toBe('rejected');
      expect(orchestrator.getState(id).rejectionReason).toBe(
        'Entity name not clear enough'
      );
    });

    it('should reject on deployment failure', async () => {
      const id = await orchestrator.startPipeline('Create entity', 'user-1');

      // Progress to execution stage
      await orchestrator.submitAIR(id, {} as any, 'planner');
      await orchestrator.submitIntentValidation(
        id,
        { valid: true, checks: [], summary: 'OK' },
        'validator'
      );
      await orchestrator.submitManifest(id, {} as any, 'implementer');
      await orchestrator.submitOutputValidation(
        id,
        { valid: true, checks: [], summary: 'OK' },
        'validator'
      );
      await orchestrator.submitReviewApproval(id, {
        approvedBy: 'admin',
        approvedAt: new Date(),
      });

      expect(orchestrator.getState(id).stage).toBe('execution');

      // Deployment fails
      await orchestrator.submitDeploymentResult(
        id,
        { success: false, error: 'Database error' },
        'executor'
      );

      expect(orchestrator.getState(id).stage).toBe('rejected');
    });
  });

  describe('Human Review', () => {
    it('should require human review by default', async () => {
      const id = await orchestrator.startPipeline('Create entity', 'user-1');

      expect(orchestrator.getState(id).requiresReview).toBe(true);
    });

    it('should capture review comments on approval', async () => {
      const id = await orchestrator.startPipeline('Create entity', 'user-1');

      // Progress to review
      await orchestrator.submitAIR(id, {} as any, 'planner');
      await orchestrator.submitIntentValidation(
        id,
        { valid: true, checks: [], summary: 'OK' },
        'validator'
      );
      await orchestrator.submitManifest(id, {} as any, 'implementer');
      await orchestrator.submitOutputValidation(
        id,
        { valid: true, checks: [], summary: 'OK' },
        'validator'
      );

      await orchestrator.submitReviewApproval(id, {
        approvedBy: 'admin@county.gov',
        approvedAt: new Date(),
        comments: 'Looks good for hurricane prep',
      });

      const state = orchestrator.getState(id);
      expect(state.reviewApproval?.approvedBy).toBe('admin@county.gov');
      expect(state.reviewApproval?.comments).toBe('Looks good for hurricane prep');
    });
  });

  describe('Audit Log', () => {
    it('should record all events', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');

      await orchestrator.submitAIR(id, {} as any, 'planner');

      const log = orchestrator.getAuditLog(id);

      expect(log.length).toBe(2);
      expect(log[0].action).toBe('pipeline_started');
      expect(log[1].action).toBe('air_submitted');
    });

    it('should record decisions and reasons', async () => {
      const id = await orchestrator.startPipeline('Create entity', 'user-1');

      await orchestrator.submitAIR(id, {} as any, 'planner');
      await orchestrator.submitIntentValidation(
        id,
        {
          valid: false,
          checks: [
            { name: 'test', passed: false, message: 'Bad', severity: 'error' },
          ],
          summary: 'Rejected because bad',
        },
        'validator'
      );

      const log = orchestrator.getAuditLog(id);
      const rejectionEvent = log.find((e) => e.action === 'intent_rejected');

      expect(rejectionEvent?.decision).toBe('reject');
      expect(rejectionEvent?.reason).toBe('Rejected because bad');
    });
  });

  describe('Pipeline Listing', () => {
    it('should list all pipelines', async () => {
      await orchestrator.startPipeline('Request 1', 'user-1');
      await orchestrator.startPipeline('Request 2', 'user-2');

      const all = orchestrator.listPipelines();
      expect(all.length).toBe(2);
    });

    it('should filter by stage', async () => {
      const id1 = await orchestrator.startPipeline('Request 1', 'user-1');
      const id2 = await orchestrator.startPipeline('Request 2', 'user-2');

      // Progress id1 to intent_validation
      await orchestrator.submitAIR(id1, {} as any, 'planner');

      const planning = orchestrator.listPipelines({ stage: 'planning' });
      const validation = orchestrator.listPipelines({ stage: 'intent_validation' });

      expect(planning.length).toBe(1);
      expect(validation.length).toBe(1);
    });
  });
});
