/**
 * Pipeline Orchestrator
 *
 * Manages the multi-agent pipeline flow and enforces handoff rules.
 * Human review is REQUIRED by default - trust is earned, not assumed.
 */

import type { AIR, ExplicitRequirements } from '../air/types.js';
import type { EntityManifest } from '../schema/manifest.js';
import type { IntentFidelityResult } from './agents/ValidatorAgent.js';

export type PipelineStage =
  | 'planning'
  | 'intent_validation'
  | 'implementation'
  | 'output_validation'
  | 'review'
  | 'execution'
  | 'complete'
  | 'rejected';

export interface PipelineConfig {
  requireHumanReview: boolean; // Default: true
  autoDeployEnabled: boolean; // Default: false
  autoDeployEnabledBy?: string;
  autoDeployEnabledAt?: Date;
}

export interface PipelineState {
  id: string;
  stage: PipelineStage;
  userRequest: string;
  requestedBy: string;
  startedAt: Date;
  requiresReview: boolean; // Captured from config at pipeline start

  // Artifacts produced at each stage
  air?: AIR;
  explicitRequirements?: ExplicitRequirements; // What the user explicitly stated
  airValidation?: ValidationResult;
  fidelityCheck?: IntentFidelityResult; // Intent fidelity validation
  manifest?: EntityManifest;
  manifestValidation?: ValidationResult;
  reviewApproval?: ReviewApproval;
  deploymentResult?: DeploymentResult;

  // Audit trail
  history: PipelineEvent[];

  // Error state
  error?: string;
  rejectionReason?: string;
}

export interface PipelineEvent {
  timestamp: Date;
  stage: PipelineStage;
  agent: string;
  action: string;
  input?: unknown;
  output?: unknown;
  decision?: 'approve' | 'reject';
  reason?: string;
}

export interface ValidationResult {
  valid: boolean;
  checks: ValidationCheck[];
  summary: string;
}

export interface ValidationCheck {
  name: string;
  passed: boolean;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export interface ReviewApproval {
  approvedBy: string;
  approvedAt: Date;
  comments?: string;
}

export interface DeploymentResult {
  success: boolean;
  entityName?: string;
  error?: string;
}

export class Orchestrator {
  private state: Map<string, PipelineState> = new Map();
  private config: PipelineConfig;

  constructor(config: Partial<PipelineConfig> = {}) {
    this.config = {
      requireHumanReview: true, // DEFAULT: Human review required
      autoDeployEnabled: false,
      ...config,
    };
  }

  async startPipeline(userRequest: string, requestedBy: string): Promise<string> {
    const id = this.generateId();

    const state: PipelineState = {
      id,
      stage: 'planning',
      userRequest,
      requestedBy,
      startedAt: new Date(),
      requiresReview: this.config.requireHumanReview, // Captured at start
      history: [
        {
          timestamp: new Date(),
          stage: 'planning',
          agent: 'orchestrator',
          action: 'pipeline_started',
          input: {
            userRequest,
            requestedBy,
            requiresReview: this.config.requireHumanReview,
          },
        },
      ],
    };

    this.state.set(id, state);
    return id;
  }

  async submitAIR(
    pipelineId: string,
    air: AIR,
    agent: string,
    explicitRequirements?: ExplicitRequirements
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'planning');
    this.assertAgent(agent, 'planner');

    state.air = air;
    state.explicitRequirements = explicitRequirements;
    state.stage = 'intent_validation';
    this.addEvent(state, {
      timestamp: new Date(),
      stage: 'planning',
      agent,
      action: 'air_submitted',
      output: { air, explicitRequirements },
    });
  }

  async submitIntentValidation(
    pipelineId: string,
    result: ValidationResult,
    agent: string,
    fidelityCheck?: IntentFidelityResult
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'intent_validation');
    this.assertAgent(agent, 'validator');

    state.airValidation = result;
    state.fidelityCheck = fidelityCheck;

    // Fidelity failures are always blocking errors
    const fidelityValid = !fidelityCheck || fidelityCheck.valid;
    const isValid = result.valid && fidelityValid;

    if (isValid) {
      state.stage = 'implementation';
      this.addEvent(state, {
        timestamp: new Date(),
        stage: 'intent_validation',
        agent,
        action: 'intent_approved',
        output: { result, fidelityCheck },
        decision: 'approve',
      });
    } else {
      state.stage = 'rejected';

      // Build rejection reason from both validation and fidelity
      const reasons: string[] = [];
      if (!result.valid) {
        reasons.push(result.summary);
      }
      if (fidelityCheck && !fidelityCheck.valid) {
        reasons.push(`Intent fidelity violation: ${fidelityCheck.violations.join('; ')}`);
      }
      state.rejectionReason = reasons.join(' | ');

      this.addEvent(state, {
        timestamp: new Date(),
        stage: 'intent_validation',
        agent,
        action: 'intent_rejected',
        output: { result, fidelityCheck },
        decision: 'reject',
        reason: state.rejectionReason,
      });
    }
  }

  async submitManifest(
    pipelineId: string,
    manifest: EntityManifest,
    agent: string
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'implementation');
    this.assertAgent(agent, 'implementer');

    state.manifest = manifest;
    state.stage = 'output_validation';
    this.addEvent(state, {
      timestamp: new Date(),
      stage: 'implementation',
      agent,
      action: 'manifest_submitted',
      output: manifest,
    });
  }

  async submitOutputValidation(
    pipelineId: string,
    result: ValidationResult,
    agent: string
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'output_validation');
    this.assertAgent(agent, 'validator');

    state.manifestValidation = result;

    if (result.valid) {
      // ALWAYS go to review by default - human approval required
      state.stage = 'review';
      this.addEvent(state, {
        timestamp: new Date(),
        stage: 'output_validation',
        agent,
        action: 'manifest_approved_pending_review',
        output: result,
        decision: 'approve',
      });
    } else {
      state.stage = 'rejected';
      state.rejectionReason = result.summary;
      this.addEvent(state, {
        timestamp: new Date(),
        stage: 'output_validation',
        agent,
        action: 'manifest_rejected',
        output: result,
        decision: 'reject',
        reason: result.summary,
      });
    }
  }

  async submitReviewApproval(
    pipelineId: string,
    approval: ReviewApproval
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'review');

    state.reviewApproval = approval;
    state.stage = 'execution';
    this.addEvent(state, {
      timestamp: new Date(),
      stage: 'review',
      agent: 'human',
      action: 'human_review_approved',
      output: approval,
      decision: 'approve',
      reason: approval.comments,
    });
  }

  async submitReviewRejection(
    pipelineId: string,
    rejectedBy: string,
    reason: string
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'review');

    state.stage = 'rejected';
    state.rejectionReason = reason;
    this.addEvent(state, {
      timestamp: new Date(),
      stage: 'review',
      agent: 'human',
      action: 'human_review_rejected',
      output: { rejectedBy, reason },
      decision: 'reject',
      reason,
    });
  }

  async submitDeploymentResult(
    pipelineId: string,
    result: DeploymentResult,
    agent: string
  ): Promise<void> {
    const state = this.getState(pipelineId);

    this.assertStage(state, 'execution');
    this.assertAgent(agent, 'executor');

    state.deploymentResult = result;
    state.stage = result.success ? 'complete' : 'rejected';

    this.addEvent(state, {
      timestamp: new Date(),
      stage: 'execution',
      agent,
      action: result.success ? 'deployment_succeeded' : 'deployment_failed',
      output: result,
      decision: result.success ? 'approve' : 'reject',
      reason: result.error,
    });
  }

  getState(pipelineId: string): PipelineState {
    const state = this.state.get(pipelineId);
    if (!state) {
      throw new Error(`Pipeline not found: ${pipelineId}`);
    }
    return state;
  }

  getAuditLog(pipelineId: string): PipelineEvent[] {
    return this.getState(pipelineId).history;
  }

  /**
   * List all pipelines, optionally filtered by stage.
   */
  listPipelines(filter?: { stage?: PipelineStage }): PipelineState[] {
    const pipelines = Array.from(this.state.values());
    if (filter?.stage) {
      return pipelines.filter((p) => p.stage === filter.stage);
    }
    return pipelines;
  }

  private assertStage(state: PipelineState, expected: PipelineStage): void {
    if (state.stage !== expected) {
      throw new Error(
        `Invalid stage transition. Pipeline is at '${state.stage}', expected '${expected}'`
      );
    }
  }

  private assertAgent(actual: string, expected: string): void {
    if (actual !== expected) {
      throw new Error(
        `Wrong agent. '${actual}' cannot perform this action, expected '${expected}'`
      );
    }
  }

  private addEvent(state: PipelineState, event: PipelineEvent): void {
    state.history.push(event);
  }

  private generateId(): string {
    return `pipeline-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  }
}
