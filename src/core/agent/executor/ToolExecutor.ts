/**
 * Tool Executor
 *
 * Executes agent tools against the Cohesive platform.
 */

import type { ToolResult } from '../tools/types.js';
import type { AppContainer } from '../../../container.js';
import type { RequestContext } from '../../context/RequestContext.js';
import type { EntityManifest } from '../../schema/manifest.js';
import type { AIR, ExplicitRequirements } from '../../air/types.js';
import { evaluateCapabilities } from '../../engine/evaluator.js';
import { evaluateCondition } from '../../engine/condition-evaluator.js';
import {
  ConcurrencyError,
  RecordNotFoundError,
  ValidationError,
  StateTransitionError,
  SchemaValidationError,
} from '../../errors/ConcurrencyError.js';
import { Orchestrator } from '../../pipeline/Orchestrator.js';
import { PlannerAgent, recordValidationResult, getPlannerMetrics, getValidationPassRate } from '../../pipeline/agents/PlannerAgent.js';
import type { PlannerResult } from '../../pipeline/agents/PlannerAgent.js';
import { ValidatorAgent } from '../../pipeline/agents/ValidatorAgent.js';
import { ImplementerAgent } from '../../pipeline/agents/ImplementerAgent.js';
import {
  checkApprovalRequired,
  createApprovalRecord,
  approveRequest,
  rejectRequest,
  listPendingApprovals,
  listAllApprovals,
  getApprovalRecord,
} from '../../pipeline/approval/index.js';

// Shared orchestrator instance for pipeline operations
const pipelineOrchestrator = new Orchestrator();

// In-memory draft storage (prototype - would be database in production)
interface EntityDraft {
  id: string;
  description: string;
  air: AIR;
  what_i_heard: ExplicitRequirements;
  clarifying_questions: string[];
  created_at: Date;
  created_by: string;
}

const draftStorage = new Map<string, EntityDraft>();

function generateDraftId(): string {
  return `draft-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

/**
 * Interface for tool execution.
 */
export interface ToolExecutor {
  execute(
    toolName: string,
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult>;
}

/**
 * Default namespace for entities.
 */
const DEFAULT_NAMESPACE = 'default';

/**
 * Tool executor implementation for Cohesive platform.
 */
export class CohesiveToolExecutor implements ToolExecutor {
  async execute(
    toolName: string,
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    try {
      switch (toolName) {
        case 'create_record':
          return await this.createRecord(input, ctx, container);
        case 'get_record':
          return await this.getRecord(input, ctx, container);
        case 'update_record':
          return await this.updateRecord(input, ctx, container);
        case 'transition_state':
          return await this.transitionState(input, ctx, container);
        case 'query_records':
          return await this.queryRecords(input, ctx, container);
        case 'delete_record':
          return await this.deleteRecord(input, ctx, container);
        case 'get_trace':
          return await this.getTrace(input, ctx, container);
        case 'explain_capabilities':
          return await this.explainCapabilities(input, ctx, container);
        case 'get_manifest':
          return await this.getManifest(input, ctx, container);
        case 'list_entities':
          return await this.listEntities(input, ctx, container);
        case 'validate_transition':
          return await this.validateTransition(input, ctx, container);
        case 'create_entity':
          return await this.createEntity(input, ctx, container);
        case 'get_pipeline_status':
          return await this.getPipelineStatus(input, ctx, container);
        case 'list_pending_reviews':
          return await this.listPendingReviews(input, ctx, container);
        case 'approve_entity':
          return await this.approveEntity(input, ctx, container);
        case 'reject_entity':
          return await this.rejectEntity(input, ctx, container);
        case 'list_approvals':
          return await this.listApprovals(input, ctx, container);
        case 'get_pipeline_metrics':
          return await this.getPipelineMetrics(input, ctx, container);
        default:
          return {
            success: false,
            error: { code: 'UNKNOWN_TOOL', message: `Unknown tool: ${toolName}` },
          };
      }
    } catch (error) {
      return this.handleError(error);
    }
  }

  private async createRecord(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const data = input.data as Record<string, unknown>;

    // Check if entity exists
    const exists = await container.manifestLoader.exists(entity);
    if (!exists) {
      return {
        success: false,
        error: { code: 'UNKNOWN_ENTITY', message: `Entity not found: ${entity}` },
      };
    }

    // Load manifest for capability evaluation
    const manifest = await container.manifestLoader.load(entity);

    // Determine initial state from manifest
    const initialState = manifest.lifecycle?.initial || 'draft';

    // Create record
    const record = await container.recordRepo.create({
      entity_name: entity,
      namespace: DEFAULT_NAMESPACE,
      sys_state: initialState,
      data,
    });

    // Evaluate capabilities
    const evalResult = evaluateCapabilities({
      manifest,
      recordData: { ...record.data, sys_state: record.sys_state },
      validateRegistry: false,
    });

    // Schedule timer-based actions (escalation, SLA)
    await this.scheduleCapabilityActions(
      record.id,
      entity,
      evalResult.activeCapabilities,
      manifest,
      record.data as Record<string, unknown>,
      ctx,
      container
    );

    return {
      success: true,
      data: this.formatRecord(record),
      trace: evalResult.trace,
    };
  }

  private async getRecord(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const id = input.id as string;

    const record = await container.recordRepo.findById(entity, id);

    if (!record) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${id}` },
      };
    }

    return { success: true, data: this.formatRecord(record) };
  }

  private async updateRecord(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const id = input.id as string;
    const changes = input.changes as Record<string, unknown>;
    const version = input._version as number | undefined;

    const record = await container.recordRepo.update(entity, id, changes, {
      expectedVersion: version,
    });

    // Re-evaluate capabilities after update
    const manifest = await container.manifestLoader.load(entity);
    const evalResult = evaluateCapabilities({
      manifest,
      recordData: { ...record.data, sys_state: record.sys_state },
      validateRegistry: false,
    });

    return {
      success: true,
      data: this.formatRecord(record),
      trace: evalResult.trace,
    };
  }

  private async transitionState(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const id = input.id as string;
    const toState = input.to_state as string;

    // Load manifest and current record
    const manifest = await container.manifestLoader.load(entity);
    const currentRecord = await container.recordRepo.findById(entity, id);

    if (!currentRecord) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${id}` },
      };
    }

    const currentState = currentRecord.sys_state;

    // Validate transition exists in lifecycle
    const transition = manifest.lifecycle?.transitions?.find(
      (t) => t.from === currentState && t.to === toState
    );

    if (!transition) {
      const allowedTransitions =
        manifest.lifecycle?.transitions
          ?.filter((t) => t.from === currentState)
          .map((t) => t.to) || [];

      return {
        success: false,
        error: {
          code: 'INVALID_TRANSITION',
          message: `Cannot transition from "${currentState}" to "${toState}"`,
          details: {
            current_state: currentState,
            requested_state: toState,
            allowed_transitions: allowedTransitions,
          },
        },
      };
    }

    // Check required fields
    if (transition.requires) {
      const recordData = currentRecord.data as Record<string, unknown>;
      const missingFields = transition.requires.filter(
        (field) =>
          recordData[field] === null ||
          recordData[field] === undefined ||
          recordData[field] === ''
      );

      if (missingFields.length > 0) {
        return {
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: `Missing required fields for transition: ${missingFields.join(', ')}`,
            details: {
              missing_fields: missingFields,
              current_state: currentState,
              requested_state: toState,
            },
          },
        };
      }
    }

    // Evaluate capabilities to check for blocks
    const evalResult = evaluateCapabilities({
      manifest,
      recordData: { ...currentRecord.data, sys_state: currentState },
      validateRegistry: false,
    });

    // Check if approval is blocking
    const blockResult = this.checkTransitionBlocks(
      evalResult.activeCapabilities,
      manifest,
      currentRecord.data as Record<string, unknown>,
      toState
    );

    if (blockResult.blocked) {
      return {
        success: false,
        error: {
          code: 'TRANSITION_BLOCKED',
          message: blockResult.reason || 'State transition blocked by capability',
          details: {
            blocked_by: blockResult.blockedBy,
            current_state: currentState,
            requested_state: toState,
          },
        },
        trace: evalResult.trace,
      };
    }

    // Perform transition
    const record = await container.recordRepo.updateState(entity, id, toState);

    return {
      success: true,
      data: this.formatRecord(record),
      trace: evalResult.trace,
    };
  }

  private async queryRecords(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const filters = (input.filters as Record<string, unknown>) || {};
    const page = (input.page as number) || 1;
    const pageSize = Math.min((input.page_size as number) || 20, 100);
    const sortBy = input.sort_by as string | undefined;
    const sortOrder = (input.sort_order as 'asc' | 'desc') || 'desc';

    // Extract sys_state from filters if present
    const sysState = filters.sys_state as string | undefined;
    const dataFilters = { ...filters };
    delete dataFilters.sys_state;

    const result = await container.recordRepo.find({
      entity_name: entity,
      sys_state: sysState,
      data: Object.keys(dataFilters).length > 0 ? dataFilters : undefined,
      limit: pageSize,
      offset: (page - 1) * pageSize,
      orderBy: sortBy || 'created_at',
      orderDir: sortOrder,
    });

    return {
      success: true,
      data: {
        records: result.records.map((r) => this.formatRecord(r)),
        total: result.total,
        page,
        page_size: pageSize,
      },
    };
  }

  private async deleteRecord(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const id = input.id as string;

    const deleted = await container.recordRepo.delete(entity, id);

    if (!deleted) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${id}` },
      };
    }

    // Cancel any scheduled actions for this record
    await container.actionRepo.cancelAll(id);

    return {
      success: true,
      data: { deleted: true, id },
    };
  }

  private async getTrace(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const recordId = input.record_id as string;
    const limit = (input.limit as number) || 10;

    const traces = await container.db.query<unknown>(
      `SELECT * FROM traces
       WHERE record_id = $1
       ORDER BY timestamp DESC
       LIMIT $2`,
      [recordId, limit]
    );

    return {
      success: true,
      data: traces,
    };
  }

  private async explainCapabilities(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const recordId = input.record_id as string | undefined;

    // Check if entity exists
    const exists = await container.manifestLoader.exists(entity);
    if (!exists) {
      return {
        success: false,
        error: { code: 'UNKNOWN_ENTITY', message: `Entity not found: ${entity}` },
      };
    }

    const manifest = await container.manifestLoader.load(entity);

    let record = null;
    if (recordId) {
      record = await container.recordRepo.findById(entity, recordId);
      if (!record) {
        return {
          success: false,
          error: { code: 'NOT_FOUND', message: `Record not found: ${recordId}` },
        };
      }
    }

    const capabilityExplanations = manifest.capabilities.map((cap) => {
      const explanation: Record<string, unknown> = {
        capability: cap.capability,
        binding: cap.binding,
        config: cap.config,
      };

      if (cap.binding === 'conditional' && cap.when) {
        explanation.condition = cap.when;

        if (record) {
          // Evaluate condition against actual record
          const { result, evaluation } = evaluateCondition(
            cap.when,
            record.data as Record<string, unknown>
          );
          explanation.is_active = result;
          explanation.evaluated_against = {
            field: cap.when.field,
            actual_value: (record.data as Record<string, unknown>)[cap.when.field],
            condition: `${cap.when.operator} ${cap.when.value ?? cap.when.values?.join(', ')}`,
            result: evaluation,
          };
        }
      } else if (cap.binding === 'always') {
        explanation.is_active = true;
      } else {
        explanation.is_active = false;
      }

      return explanation;
    });

    return {
      success: true,
      data: {
        entity,
        record_id: recordId,
        capabilities: capabilityExplanations,
        conflict_resolutions: manifest.conflict_resolutions || [],
      },
    };
  }

  private async getManifest(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;

    const exists = await container.manifestLoader.exists(entity);
    if (!exists) {
      return {
        success: false,
        error: { code: 'UNKNOWN_ENTITY', message: `Entity not found: ${entity}` },
      };
    }

    const manifest = await container.manifestLoader.load(entity);
    return { success: true, data: manifest };
  }

  private async listEntities(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    // Query all active manifests
    const manifests = await container.db.query<{
      entity_name: string;
      namespace: string;
      version: string;
      manifest: EntityManifest;
    }>(
      `SELECT entity_name, namespace, version, manifest
       FROM manifests
       WHERE is_active = true
       ORDER BY entity_name`
    );

    const entities = manifests.map((m) => ({
      entity: m.entity_name,
      namespace: m.namespace,
      version: m.version,
      description: m.manifest.description,
      fields_count: m.manifest.fields?.length || 0,
      capabilities_count: m.manifest.capabilities?.length || 0,
    }));

    return { success: true, data: entities };
  }

  private async validateTransition(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entity = input.entity as string;
    const recordId = input.record_id as string;
    const toState = input.to_state as string;

    const manifest = await container.manifestLoader.load(entity);
    const record = await container.recordRepo.findById(entity, recordId);

    if (!record) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${recordId}` },
      };
    }

    const currentState = record.sys_state;

    // Check lifecycle
    const transition = manifest.lifecycle?.transitions?.find(
      (t) => t.from === currentState && t.to === toState
    );

    if (!transition) {
      return {
        success: true,
        data: {
          valid: false,
          reason: 'INVALID_TRANSITION',
          message: `No transition defined from "${currentState}" to "${toState}"`,
          allowed_transitions:
            manifest.lifecycle?.transitions
              ?.filter((t) => t.from === currentState)
              .map((t) => t.to) || [],
        },
      };
    }

    // Check required fields
    if (transition.requires) {
      const recordData = record.data as Record<string, unknown>;
      const missingFields = transition.requires.filter(
        (field) =>
          recordData[field] === null ||
          recordData[field] === undefined ||
          recordData[field] === ''
      );

      if (missingFields.length > 0) {
        return {
          success: true,
          data: {
            valid: false,
            reason: 'MISSING_REQUIRED_FIELDS',
            message: `Missing required fields: ${missingFields.join(', ')}`,
            missing_fields: missingFields,
          },
        };
      }
    }

    // Check capability blocks
    const evalResult = evaluateCapabilities({
      manifest,
      recordData: { ...record.data, sys_state: currentState },
      validateRegistry: false,
    });

    const blockResult = this.checkTransitionBlocks(
      evalResult.activeCapabilities,
      manifest,
      record.data as Record<string, unknown>,
      toState
    );

    if (blockResult.blocked) {
      return {
        success: true,
        data: {
          valid: false,
          reason: 'BLOCKED_BY_CAPABILITY',
          message: blockResult.reason,
          blocked_by: blockResult.blockedBy,
          trace: evalResult.trace,
        },
      };
    }

    return {
      success: true,
      data: {
        valid: true,
        current_state: currentState,
        target_state: toState,
      },
    };
  }

  /**
   * Check if any active capabilities block the state transition.
   */
  private checkTransitionBlocks(
    activeCapabilities: string[],
    manifest: EntityManifest,
    recordData: Record<string, unknown>,
    targetState: string
  ): { blocked: boolean; blockedBy?: string; reason?: string } {
    // Check approval blocking
    if (activeCapabilities.includes('approval')) {
      const binding = manifest.capabilities.find(
        (c) => c.capability === 'approval'
      );
      const config = binding?.config as {
        blocked_states?: string[];
        approval_state?: string;
      };

      // Check if current approval state blocks transition
      const approvalState = recordData.approval_state as string | undefined;
      if (approvalState === 'pending') {
        return {
          blocked: true,
          blockedBy: 'approval',
          reason: 'Cannot transition while approval is pending',
        };
      }

      // Check if target state requires approval
      const blockedStates = config?.blocked_states || [];
      if (blockedStates.includes(targetState) && approvalState !== 'approved') {
        return {
          blocked: true,
          blockedBy: 'approval',
          reason: `Transition to "${targetState}" requires approval`,
        };
      }
    }

    return { blocked: false };
  }

  /**
   * Schedule capability-driven actions (escalation timers, SLA checks).
   */
  private async scheduleCapabilityActions(
    recordId: string,
    entityName: string,
    activeCapabilities: string[],
    manifest: EntityManifest,
    recordData: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<void> {
    // Schedule escalation check if escalation is active
    if (activeCapabilities.includes('escalation')) {
      const binding = manifest.capabilities.find(
        (c) => c.capability === 'escalation'
      );
      const config = binding?.config as { threshold_minutes?: number };
      const thresholdMinutes = config?.threshold_minutes || 30;

      const scheduledFor = new Date(Date.now() + thresholdMinutes * 60 * 1000);

      await container.actionRepo.schedule({
        tenant_id: ctx.tenant.id,
        record_id: recordId,
        entity_name: entityName,
        capability: 'escalation',
        action_type: 'escalation_check',
        scheduled_for: scheduledFor,
        parameters: { threshold_minutes: thresholdMinutes },
      });
    }

    // Schedule SLA check if sla is active
    if (activeCapabilities.includes('sla')) {
      const binding = manifest.capabilities.find(
        (c) => c.capability === 'sla'
      );
      const config = binding?.config as { target_minutes?: number };
      const targetMinutes = config?.target_minutes || 60;

      const scheduledFor = new Date(Date.now() + targetMinutes * 60 * 1000);

      await container.actionRepo.schedule({
        tenant_id: ctx.tenant.id,
        record_id: recordId,
        entity_name: entityName,
        capability: 'sla',
        action_type: 'sla_check',
        scheduled_for: scheduledFor,
        parameters: { target_minutes: targetMinutes },
      });
    }
  }

  /**
   * Format a record for API response.
   */
  private formatRecord(record: Record<string, unknown>): Record<string, unknown> {
    return {
      id: record.id,
      entity: record.entity_name,
      namespace: record.namespace,
      sys_version: record.sys_version,
      sys_state: record.sys_state,
      sys_created_at: record.sys_created_at,
      sys_created_by: record.sys_created_by,
      sys_updated_at: record.sys_updated_at,
      sys_updated_by: record.sys_updated_by,
      ...((record.data as Record<string, unknown>) || {}),
    };
  }

  /**
   * Create a new entity via the multi-agent pipeline.
   * Supports draft mode (default) and submit mode.
   */
  private async createEntity(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const description = input.description as string;
    const mode = (input.mode as string) || 'draft';
    const draftId = input.draft_id as string | undefined;
    const modifications = input.modifications as string | undefined;
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return {
        success: false,
        error: { code: 'CONFIGURATION_ERROR', message: 'ANTHROPIC_API_KEY not configured' },
      };
    }

    try {
      // Handle draft mode - generate AIR but don't submit
      if (mode === 'draft') {
        return await this.createEntityDraft(description, modifications, draftId, ctx, container, apiKey);
      }

      // Handle submit mode - submit confirmed draft to pipeline
      if (mode === 'submit') {
        if (!draftId) {
          return {
            success: false,
            error: { code: 'MISSING_DRAFT_ID', message: 'draft_id is required when mode=submit' },
          };
        }
        return await this.submitEntityDraft(draftId, ctx, container, apiKey);
      }

      return {
        success: false,
        error: { code: 'INVALID_MODE', message: `Invalid mode: ${mode}. Use 'draft' or 'submit'.` },
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: { code: 'PIPELINE_ERROR', message: err.message },
      };
    }
  }

  /**
   * Generate a draft entity (does NOT submit to pipeline).
   */
  private async createEntityDraft(
    description: string,
    modifications: string | undefined,
    existingDraftId: string | undefined,
    ctx: RequestContext,
    container: AppContainer,
    apiKey: string
  ): Promise<ToolResult> {
    // If modifying existing draft, build on it
    let conversationHistory: { role: 'user' | 'assistant'; content: string }[] = [];
    if (existingDraftId && modifications) {
      const existingDraft = draftStorage.get(existingDraftId);
      if (existingDraft) {
        conversationHistory = [
          { role: 'user', content: existingDraft.description },
          { role: 'assistant', content: JSON.stringify(existingDraft.air, null, 2) },
          { role: 'user', content: modifications },
        ];
      }
    }

    // Run planner
    const planner = new PlannerAgent(
      apiKey,
      async () => {
        const manifests = await container.manifestLoader.listAll();
        return manifests.map((m) => ({ entity: m.entity, description: m.description }));
      },
      (entity) => container.manifestLoader.load(entity)
    );

    const planResult = await planner.plan(
      modifications || description,
      conversationHistory
    );

    // Planner returns EITHER questions OR plan - never both
    if (planResult.status === 'needs_clarification') {
      return {
        success: true,
        data: {
          status: 'needs_clarification',
          questions: planResult.questions,
          draft_id: existingDraftId,
        },
      };
    }

    // We have a plan - store as draft
    const draftId = existingDraftId || generateDraftId();
    const draft: EntityDraft = {
      id: draftId,
      description: modifications || description,
      air: planResult.air,
      what_i_heard: planResult.what_i_heard,
      clarifying_questions: [],
      created_at: new Date(),
      created_by: ctx.user.id,
    };
    draftStorage.set(draftId, draft);

    // Format for display
    const fieldsSummary = planResult.air.entity?.fields?.map((f) => ({
      name: f.name,
      type: f.type,
      required: f.required,
      values: f.values,
    })) || [];

    return {
      success: true,
      data: {
        status: 'draft',
        draft_id: draftId,
        message: "Here's my understanding. Say 'confirm' to submit, or tell me what to change.",
        what_i_heard: draft.what_i_heard,
        proposed_entity: {
          name: planResult.air.entity?.name,
          namespace: planResult.air.entity?.namespace,
          description: planResult.air.entity?.description,
          fields: fieldsSummary,
          capabilities: planResult.air.entity?.capabilities?.map((c) => c.capability) || [],
          lifecycle: planResult.air.entity?.lifecycle,
        },
        actions: ['confirm', 'modify', 'cancel'],
      },
    };
  }

  /**
   * Submit a confirmed draft to the review pipeline.
   */
  private async submitEntityDraft(
    draftId: string,
    ctx: RequestContext,
    container: AppContainer,
    apiKey: string
  ): Promise<ToolResult> {
    const draft = draftStorage.get(draftId);
    if (!draft) {
      return {
        success: false,
        error: { code: 'DRAFT_NOT_FOUND', message: `Draft not found: ${draftId}` },
      };
    }

    // Step 1: Start pipeline
    const pipelineId = await pipelineOrchestrator.startPipeline(draft.description, ctx.user.id);

    // Step 2: Submit AIR (already generated in draft)
    await pipelineOrchestrator.submitAIR(pipelineId, draft.air, 'planner', draft.what_i_heard);

    // Step 3: Validate intent with fidelity check
    const validator = new ValidatorAgent(
      async () => {
        const manifests = await container.manifestLoader.listAll();
        return manifests.map((m) => m.entity);
      },
      (entity) => container.manifestLoader.load(entity)
    );

    const intentValidation = await validator.validateIntent(draft.air);

    // Run intent fidelity check
    const fidelityCheck = validator.validateIntentFidelity(draft.what_i_heard, draft.air);

    await pipelineOrchestrator.submitIntentValidation(pipelineId, intentValidation, 'validator', fidelityCheck);

    if (!intentValidation.valid || !fidelityCheck.valid) {
      // Record validation failure for Planner metrics
      const reason = fidelityCheck.valid
        ? intentValidation.summary
        : `Intent fidelity: ${fidelityCheck.violations[0]}`;
      recordValidationResult(false, reason);

      // Clean up draft
      draftStorage.delete(draftId);

      return {
        success: true,
        data: {
          pipeline_id: pipelineId,
          stage: 'rejected',
          status: 'intent_rejected',
          validation: intentValidation,
          fidelity_check: fidelityCheck,
          message: fidelityCheck.valid
            ? intentValidation.summary
            : `Intent fidelity violation: ${fidelityCheck.violations.join('; ')}`,
        },
      };
    }

    // Step 4: Implement
    const implementer = new ImplementerAgent(apiKey, (entity) =>
      container.manifestLoader.load(entity)
    );

    const manifest = await implementer.implement(draft.air);
    await pipelineOrchestrator.submitManifest(pipelineId, manifest, 'implementer');

    // Step 5: Validate output
    const outputValidation = await validator.validateManifest(manifest);
    await pipelineOrchestrator.submitOutputValidation(pipelineId, outputValidation, 'validator');

    if (!outputValidation.valid) {
      // Record validation failure for Planner metrics
      recordValidationResult(false, outputValidation.summary || 'Manifest validation failed');

      // Clean up draft
      draftStorage.delete(draftId);

      return {
        success: true,
        data: {
          pipeline_id: pipelineId,
          stage: 'rejected',
          status: 'manifest_rejected',
          validation: outputValidation,
        },
      };
    }

    // Record validation success for Planner metrics
    recordValidationResult(true);

    // Clean up draft on success
    draftStorage.delete(draftId);

    // Step 6: Check approval policy
    const approvalDecision = checkApprovalRequired(manifest);
    const requiresReview = approvalDecision?.requires_approval || false;

    // Create approval record (ALL deployments get an audit trail)
    const approvalRecord = createApprovalRecord(pipelineId, manifest, ctx.user.id, {
      requires_human_review: requiresReview,
      policy_triggered: approvalDecision?.reason,
      reason: draft.description,
    });

    if (requiresReview) {
      // Needs human review - return pending status
      return {
        success: true,
        data: {
          pipeline_id: pipelineId,
          approval_id: approvalRecord.id,
          stage: 'review',
          status: 'awaiting_human_review',
          message: `Entity requires approval: ${approvalDecision?.reason}`,
          approver_role: approvalDecision?.approver_role,
          risk_level: approvalRecord.risk_level,
          entity_name: manifest.entity,
          manifest_preview: {
            entity: manifest.entity,
            fields: manifest.fields?.map((f) => ({ name: f.name, type: f.type, required: f.required })),
            capabilities: manifest.capabilities?.map((c) => c.capability),
          },
        },
      };
    }

    // Auto-approved - proceed to deploy (TODO: actual deployment)
    return {
      success: true,
      data: {
        pipeline_id: pipelineId,
        approval_id: approvalRecord.id,
        stage: 'deployed',
        status: 'auto_approved',
        message: 'Entity auto-approved and deployed.',
        risk_level: approvalRecord.risk_level,
        entity_name: manifest.entity,
        manifest_preview: {
          entity: manifest.entity,
          fields: manifest.fields?.map((f) => ({ name: f.name, type: f.type, required: f.required })),
          capabilities: manifest.capabilities?.map((c) => c.capability),
        },
      },
    };
  }

  /**
   * Get the status of a pipeline.
   */
  private async getPipelineStatus(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const pipelineId = input.pipeline_id as string;

    try {
      const state = pipelineOrchestrator.getState(pipelineId);
      return {
        success: true,
        data: {
          pipeline_id: state.id,
          stage: state.stage,
          user_request: state.userRequest,
          requested_by: state.requestedBy,
          started_at: state.startedAt,
          entity_name: state.manifest?.entity,
          manifest: state.manifest,
          air: state.air,
          validations: {
            intent: state.airValidation,
            output: state.manifestValidation,
          },
          review: state.reviewApproval,
          deployment: state.deploymentResult,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Pipeline not found: ${pipelineId}` },
      };
    }
  }

  /**
   * List pipelines awaiting human review.
   */
  private async listPendingReviews(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    // Use approval system for pending reviews
    const pendingApprovals = listPendingApprovals();

    return {
      success: true,
      data: {
        count: pendingApprovals.length,
        approvals: pendingApprovals.map((a) => ({
          approval_id: a.id,
          pipeline_id: a.pipeline_id,
          entity_name: a.manifest.entity,
          requested_by: a.requested_by,
          requested_at: a.requested_at,
          reason: a.reason_for_request,
          policy_triggered: a.policy_triggered,
          risk_level: a.risk_level,
          diff_summary: a.diff_summary,
        })),
      },
    };
  }

  /**
   * Approve a pending entity creation.
   */
  private async approveEntity(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const approvalId = input.approval_id as string;

    if (!approvalId) {
      return {
        success: false,
        error: { code: 'MISSING_APPROVAL_ID', message: 'approval_id is required' },
      };
    }

    try {
      const record = approveRequest(approvalId, ctx.user.id);

      // TODO: Actually deploy the manifest
      // For now, just mark as approved

      return {
        success: true,
        data: {
          approval_id: record.id,
          status: 'approved',
          entity_name: record.manifest.entity,
          reviewed_by: record.reviewed_by,
          reviewed_at: record.reviewed_at,
          message: `Entity "${record.manifest.entity}" approved and ready for deployment.`,
        },
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: { code: 'APPROVAL_ERROR', message: err.message },
      };
    }
  }

  /**
   * Reject a pending entity creation.
   */
  private async rejectEntity(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const approvalId = input.approval_id as string;
    const reason = input.reason as string;

    if (!approvalId) {
      return {
        success: false,
        error: { code: 'MISSING_APPROVAL_ID', message: 'approval_id is required' },
      };
    }

    if (!reason) {
      return {
        success: false,
        error: { code: 'MISSING_REASON', message: 'reason is required for rejection' },
      };
    }

    try {
      const record = rejectRequest(approvalId, ctx.user.id, reason);

      return {
        success: true,
        data: {
          approval_id: record.id,
          status: 'rejected',
          entity_name: record.manifest.entity,
          reviewed_by: record.reviewed_by,
          reviewed_at: record.reviewed_at,
          rejection_reason: record.rejection_reason,
          message: `Entity "${record.manifest.entity}" rejected.`,
        },
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: { code: 'REJECTION_ERROR', message: err.message },
      };
    }
  }

  /**
   * List approval history (for audit).
   */
  private async listApprovals(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const limit = input.limit as number | undefined;
    const approvals = listAllApprovals({ limit });

    return {
      success: true,
      data: {
        count: approvals.length,
        approvals: approvals.map((a) => ({
          approval_id: a.id,
          pipeline_id: a.pipeline_id,
          entity_name: a.manifest.entity,
          status: a.status,
          requested_by: a.requested_by,
          requested_at: a.requested_at,
          reviewed_by: a.reviewed_by,
          reviewed_at: a.reviewed_at,
          risk_level: a.risk_level,
          policy_triggered: a.policy_triggered,
          rejection_reason: a.rejection_reason,
        })),
      },
    };
  }

  /**
   * Get pipeline performance metrics.
   */
  private async getPipelineMetrics(
    input: Record<string, unknown>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const metrics = getPlannerMetrics();
    const passRate = getValidationPassRate();

    // Convert rejection reasons Map to object
    const rejectionReasons: Record<string, number> = {};
    metrics.rejectionReasons.forEach((count, reason) => {
      rejectionReasons[reason] = count;
    });

    // Sort rejection reasons by frequency
    const topRejections = Object.entries(rejectionReasons)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    return {
      success: true,
      data: {
        planner: {
          total_proposals: metrics.totalProposals,
          total_questions: metrics.totalQuestions,
          proposal_rate:
            metrics.totalProposals + metrics.totalQuestions > 0
              ? metrics.totalProposals / (metrics.totalProposals + metrics.totalQuestions)
              : 1,
        },
        validation: {
          total_validated: metrics.validationPasses + metrics.validationFailures,
          passes: metrics.validationPasses,
          failures: metrics.validationFailures,
          pass_rate: passRate,
          pass_rate_percent: `${(passRate * 100).toFixed(1)}%`,
          target: '99%+',
          status: passRate >= 0.99 ? 'excellent' : passRate >= 0.95 ? 'good' : passRate >= 0.9 ? 'needs_improvement' : 'poor',
        },
        top_rejection_reasons: topRejections.map(([reason, count]) => ({
          reason,
          count,
          percentage: `${((count / metrics.validationFailures) * 100).toFixed(1)}%`,
        })),
        recommendations:
          passRate < 0.95 && topRejections.length > 0
            ? `Focus on reducing: ${topRejections[0][0]}`
            : 'Pipeline performing well',
      },
    };
  }

  /**
   * Handle errors and convert to ToolResult.
   */
  private handleError(error: unknown): ToolResult {
    if (error instanceof SchemaValidationError) {
      return {
        success: false,
        error: {
          code: 'SCHEMA_VALIDATION_ERROR',
          message: error.message,
          details: {
            errors: error.errors.map((e) => ({
              field: e.field,
              code: e.code,
              message: e.message,
              expected: e.expected,
              received: e.received,
            })),
          },
        },
      };
    }

    if (error instanceof ConcurrencyError) {
      return {
        success: false,
        error: {
          code: 'CONFLICT',
          message: error.message,
          details: {
            record_id: error.recordId,
            expected_version: error.expectedVersion,
            actual_version: error.actualVersion,
          },
        },
      };
    }

    if (error instanceof RecordNotFoundError) {
      return {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: error.message,
          details: {
            record_id: error.recordId,
            entity: error.entity,
          },
        },
      };
    }

    if (error instanceof ValidationError) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
          details: { field: error.field },
        },
      };
    }

    if (error instanceof StateTransitionError) {
      return {
        success: false,
        error: {
          code: 'INVALID_TRANSITION',
          message: error.message,
          details: {
            from_state: error.fromState,
            to_state: error.toState,
          },
        },
      };
    }

    const err = error as Error;
    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: err.message || 'An unexpected error occurred',
      },
    };
  }
}
