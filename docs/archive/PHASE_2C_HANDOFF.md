# Phase 2C: AI Agent Admin

**Goal:** Prove an AI agent can be the primary interface for platform administration, with structural governance ensuring it cannot violate constraints — not through prompting, but through architecture.

**Prerequisites:** Phase 2B complete (APIs, context, caching, worker)

**Estimated Effort:** 4-5 days

---

## The Thesis We're Testing

> The platform's structural governance prevents violations regardless of what the AI tries. The AI doesn't need special permissions or a "safe mode" — the architecture itself is the guardrail.

This is what makes Cohesive different from "ChatGPT with database access."

---

## What This Phase Proves

| Test | What It Proves |
|------|----------------|
| AI creates valid ResourceRequest | AI can operate within the system |
| AI attempts invalid state transition → blocked | Governance prevents violations |
| AI asks "why didn't this escalate?" → gets trace | AI can reason about system behavior |
| AI tries to skip approval → blocked | Capability constraints enforced |
| AI creates 10 records consistently | Repeatability, not prompt luck |
| AI explains what capabilities are active | AI understands system state |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  CHAT UI (minimal React)                                        │
│  User talks to AI, sees actions + results                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  AGENT SERVICE                                                  │
│                                                                 │
│  1. Builds context (manifests, capabilities, recent activity)   │
│  2. Sends to Claude with tools                                  │
│  3. Executes tool calls against Cohesive API                    │
│  4. Returns results (success or governance-blocked)             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  COHESIVE PLATFORM (Phase 2A/2B)                                │
│                                                                 │
│  Validates EVERY operation:                                     │
│  • Schema validation                                            │
│  • State transition rules                                       │
│  • Capability constraints (approval blocks, SLA, etc.)          │
│  • Conflict detection                                           │
│                                                                 │
│  Returns:                                                       │
│  • Success + trace of what happened                             │
│  • Error + explanation of why it failed                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Future Extension (Phase 3+)

Phase 2C uses a single agent with direct tools. The architecture extends to multi-agent for generative tasks:

```
Phase 2C (now):          Phase 3+ (future):
                         
User                     User
  ↓                        ↓
AI Agent ←────────────── Planner Agent (intent)
  ↓                        ↓
Tools                    Validator Agent (check intent)
  ↓                        ↓
Platform API             Implementer Agent (generate AIR)
                           ↓
                         Validator Agent (check output)
                           ↓
                         Executor Agent (same tools!)
                           ↓
                         Platform API
```

The tools we build now become the executor's tools later. The platform validation doesn't change.

---

## Task 1: Define Agent Tools

Create Claude-compatible tool definitions for Cohesive operations.

### 1.1 Tool Schema Types

**File:** `src/agent/tools/types.ts`

```typescript
// Claude tool definition format
export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, PropertySchema>;
    required: string[];
  };
}

export interface PropertySchema {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  enum?: string[];
  items?: PropertySchema;
  properties?: Record<string, PropertySchema>;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  trace?: any;  // Execution trace for explainability
}
```

### 1.2 Record Tools

**File:** `src/agent/tools/recordTools.ts`

```typescript
import { ToolDefinition } from './types';

export const createRecordTool: ToolDefinition = {
  name: 'create_record',
  description: `Create a new record in an entity. The platform will validate the data against the entity's manifest and apply any active capabilities (audit trail, SLA timers, etc.). Returns the created record with system fields populated.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type to create (e.g., "ResourceRequest", "Jurisdiction")'
      },
      data: {
        type: 'object',
        description: 'The field values for the record. Must match the entity manifest schema.'
      }
    },
    required: ['entity', 'data']
  }
};

export const getRecordTool: ToolDefinition = {
  name: 'get_record',
  description: 'Retrieve a single record by ID. Returns the full record including system fields (state, version, timestamps) and all data fields.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      },
      id: {
        type: 'string',
        description: 'The record ID'
      }
    },
    required: ['entity', 'id']
  }
};

export const updateRecordTool: ToolDefinition = {
  name: 'update_record',
  description: `Update an existing record. Only provided fields are changed. The platform enforces capability constraints (e.g., cannot modify certain fields while pending approval). Include _version for optimistic locking to prevent conflicts.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      },
      id: {
        type: 'string',
        description: 'The record ID'
      },
      changes: {
        type: 'object',
        description: 'Fields to update with new values'
      },
      _version: {
        type: 'number',
        description: 'Expected version for optimistic locking (optional but recommended)'
      }
    },
    required: ['entity', 'id', 'changes']
  }
};

export const transitionStateTool: ToolDefinition = {
  name: 'transition_state',
  description: `Transition a record to a new state. The platform validates that: 1) The transition is allowed by the entity lifecycle, 2) Any required fields are present, 3) No capabilities block the transition (e.g., pending approval). Returns error with explanation if blocked.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      },
      id: {
        type: 'string',
        description: 'The record ID'
      },
      to_state: {
        type: 'string',
        description: 'The target state to transition to'
      }
    },
    required: ['entity', 'id', 'to_state']
  }
};

export const queryRecordsTool: ToolDefinition = {
  name: 'query_records',
  description: 'Query records with filters, pagination, and sorting. Returns matching records and total count.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type to query'
      },
      filters: {
        type: 'object',
        description: 'Field filters as key-value pairs (e.g., {"urgency": "immediate", "sys_state": "submitted"})'
      },
      page: {
        type: 'number',
        description: 'Page number (default: 1)'
      },
      page_size: {
        type: 'number',
        description: 'Results per page (default: 20, max: 100)'
      },
      sort_by: {
        type: 'string',
        description: 'Field to sort by (default: sys_created_at)'
      },
      sort_order: {
        type: 'string',
        enum: ['asc', 'desc'],
        description: 'Sort direction (default: desc)'
      }
    },
    required: ['entity']
  }
};

export const deleteRecordTool: ToolDefinition = {
  name: 'delete_record',
  description: 'Delete a record. This is permanent. Any scheduled actions for this record will be cancelled.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      },
      id: {
        type: 'string',
        description: 'The record ID to delete'
      }
    },
    required: ['entity', 'id']
  }
};
```

### 1.3 Explainability Tools

**File:** `src/agent/tools/explainTools.ts`

```typescript
import { ToolDefinition } from './types';

export const getTraceTool: ToolDefinition = {
  name: 'get_trace',
  description: `Get the execution trace for a record, showing exactly what happened during each operation: which capabilities were evaluated, which activated, what actions were taken, and why. Essential for answering "why did/didn't X happen?"`,
  input_schema: {
    type: 'object',
    properties: {
      record_id: {
        type: 'string',
        description: 'The record ID to get traces for'
      },
      limit: {
        type: 'number',
        description: 'Maximum number of trace entries (default: 10)'
      }
    },
    required: ['record_id']
  }
};

export const explainCapabilitiesTool: ToolDefinition = {
  name: 'explain_capabilities',
  description: `Explain which capabilities would be active for a record given its current state. Shows binding conditions and whether they evaluate to true/false. Useful for understanding why certain behaviors are or aren't happening.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      },
      record_id: {
        type: 'string',
        description: 'Specific record to evaluate against (optional - if omitted, shows all capability bindings)'
      }
    },
    required: ['entity']
  }
};

export const getManifestTool: ToolDefinition = {
  name: 'get_manifest',
  description: 'Get the full manifest for an entity, showing fields, capabilities, lifecycle states, transitions, and access rules. This is the source of truth for entity behavior.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      }
    },
    required: ['entity']
  }
};

export const listEntitiesTool: ToolDefinition = {
  name: 'list_entities',
  description: 'List all available entities in the system with their descriptions. Use this to discover what entities exist before operating on them.',
  input_schema: {
    type: 'object',
    properties: {},
    required: []
  }
};

export const validateTransitionTool: ToolDefinition = {
  name: 'validate_transition',
  description: `Check if a state transition would be allowed WITHOUT actually performing it. Returns whether the transition is valid and, if not, explains why (missing required fields, blocked by capability, invalid transition path).`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type'
      },
      record_id: {
        type: 'string',
        description: 'The record ID'
      },
      to_state: {
        type: 'string',
        description: 'The target state to validate'
      }
    },
    required: ['entity', 'record_id', 'to_state']
  }
};
```

### 1.4 Tool Registry

**File:** `src/agent/tools/index.ts`

```typescript
import { ToolDefinition } from './types';
import {
  createRecordTool,
  getRecordTool,
  updateRecordTool,
  transitionStateTool,
  queryRecordsTool,
  deleteRecordTool
} from './recordTools';
import {
  getTraceTool,
  explainCapabilitiesTool,
  getManifestTool,
  listEntitiesTool,
  validateTransitionTool
} from './explainTools';

export const ALL_TOOLS: ToolDefinition[] = [
  // Record operations
  createRecordTool,
  getRecordTool,
  updateRecordTool,
  transitionStateTool,
  queryRecordsTool,
  deleteRecordTool,
  
  // Explainability
  getTraceTool,
  explainCapabilitiesTool,
  getManifestTool,
  listEntitiesTool,
  validateTransitionTool
];

export * from './types';
export * from './recordTools';
export * from './explainTools';
```

---

## Task 2: Implement Tool Executors

Connect tools to the Cohesive API.

### 2.1 Tool Executor Interface

**File:** `src/agent/executor/ToolExecutor.ts`

```typescript
import { ToolResult } from '../tools/types';
import { AppContainer } from '../../container';
import { RequestContext } from '../../context/RequestContext';

export interface ToolExecutor {
  execute(
    toolName: string,
    input: Record<string, any>,
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult>;
}

export class CohesiveToolExecutor implements ToolExecutor {
  async execute(
    toolName: string,
    input: Record<string, any>,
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
        default:
          return {
            success: false,
            error: { code: 'UNKNOWN_TOOL', message: `Unknown tool: ${toolName}` }
          };
      }
    } catch (error) {
      return this.handleError(error);
    }
  }

  private async createRecord(
    input: { entity: string; data: Record<string, any> },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const { recordRepo, manifestLoader, evaluator, actionRepo } = container;
    
    // Load and validate manifest
    const manifest = await manifestLoader.load(input.entity);
    if (!manifest) {
      return {
        success: false,
        error: { code: 'UNKNOWN_ENTITY', message: `Entity not found: ${input.entity}` }
      };
    }

    // Create record
    const record = await recordRepo.create(input.entity, input.data);

    // Evaluate capabilities
    const evalResult = await evaluator.evaluate(manifest, record, 'create');

    // Schedule any timer actions
    for (const action of evalResult.scheduledActions || []) {
      await actionRepo.schedule({
        tenant_id: ctx.tenant.id,
        record_id: record.id,
        entity_name: input.entity,
        capability: action.capability,
        action_type: action.actionType,
        scheduled_for: action.scheduledFor,
        parameters: action.parameters
      });
    }

    return {
      success: true,
      data: record,
      trace: evalResult.trace
    };
  }

  private async getRecord(
    input: { entity: string; id: string },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const record = await container.recordRepo.findById(input.entity, input.id);
    
    if (!record) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${input.id}` }
      };
    }

    return { success: true, data: record };
  }

  private async updateRecord(
    input: { entity: string; id: string; changes: Record<string, any>; _version?: number },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const record = await container.recordRepo.update(
      input.entity,
      input.id,
      input.changes,
      { expectedVersion: input._version }
    );

    // Re-evaluate capabilities
    const manifest = await container.manifestLoader.load(input.entity);
    const evalResult = await container.evaluator.evaluate(manifest, record, 'update');

    return {
      success: true,
      data: record,
      trace: evalResult.trace
    };
  }

  private async transitionState(
    input: { entity: string; id: string; to_state: string },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const { recordRepo, manifestLoader, evaluator, actionRepo } = container;

    // Load manifest and current record
    const manifest = await manifestLoader.load(input.entity);
    const currentRecord = await recordRepo.findById(input.entity, input.id);
    
    if (!currentRecord) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${input.id}` }
      };
    }

    const currentState = currentRecord.sys_state;

    // Validate transition exists in lifecycle
    const transition = manifest.lifecycle.transitions.find(
      t => t.from === currentState && t.to === input.to_state
    );

    if (!transition) {
      const allowedTransitions = manifest.lifecycle.transitions
        .filter(t => t.from === currentState)
        .map(t => t.to);
      
      return {
        success: false,
        error: {
          code: 'INVALID_TRANSITION',
          message: `Cannot transition from "${currentState}" to "${input.to_state}"`,
          details: {
            current_state: currentState,
            requested_state: input.to_state,
            allowed_transitions: allowedTransitions
          }
        }
      };
    }

    // Check if blocked by capabilities
    const evalResult = await evaluator.evaluate(
      manifest,
      currentRecord,
      'state_transition',
      { targetState: input.to_state }
    );

    if (evalResult.blocked) {
      return {
        success: false,
        error: {
          code: 'TRANSITION_BLOCKED',
          message: evalResult.blockedReason || 'State transition blocked by capability',
          details: {
            blocked_by: evalResult.blockedBy,
            current_state: currentState,
            requested_state: input.to_state
          }
        },
        trace: evalResult.trace
      };
    }

    // Perform transition
    const record = await recordRepo.updateState(input.entity, input.id, input.to_state);

    // Cancel affected scheduled actions
    await actionRepo.cancelForStateChange(input.id, currentState, input.to_state);

    return {
      success: true,
      data: record,
      trace: evalResult.trace
    };
  }

  private async queryRecords(
    input: {
      entity: string;
      filters?: Record<string, any>;
      page?: number;
      page_size?: number;
      sort_by?: string;
      sort_order?: 'asc' | 'desc';
    },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const { records, total } = await container.recordRepo.findMany(input.entity, {
      filters: input.filters,
      page: input.page || 1,
      pageSize: input.page_size || 20,
      sortBy: input.sort_by,
      sortOrder: input.sort_order
    });

    return {
      success: true,
      data: {
        records,
        total,
        page: input.page || 1,
        page_size: input.page_size || 20
      }
    };
  }

  private async deleteRecord(
    input: { entity: string; id: string },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    await container.recordRepo.delete(input.entity, input.id);
    await container.actionRepo.cancelAll(input.id);

    return {
      success: true,
      data: { deleted: true, id: input.id }
    };
  }

  private async getTrace(
    input: { record_id: string; limit?: number },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const limit = input.limit || 10;
    
    const traces = await container.db.query(
      `SELECT * FROM _trace 
       WHERE record_id = $1 
       ORDER BY timestamp DESC 
       LIMIT $2`,
      [input.record_id, limit]
    );

    return {
      success: true,
      data: traces
    };
  }

  private async explainCapabilities(
    input: { entity: string; record_id?: string },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const manifest = await container.manifestLoader.load(input.entity);
    
    if (!manifest) {
      return {
        success: false,
        error: { code: 'UNKNOWN_ENTITY', message: `Entity not found: ${input.entity}` }
      };
    }

    let record = null;
    if (input.record_id) {
      record = await container.recordRepo.findById(input.entity, input.record_id);
    }

    const capabilityExplanations = manifest.capabilities.map(cap => {
      const explanation: any = {
        capability: cap.capability,
        binding: cap.binding,
        config: cap.config
      };

      if (cap.binding === 'conditional' && cap.when) {
        explanation.condition = cap.when;
        
        if (record) {
          // Evaluate condition against actual record
          const isActive = container.evaluator.evaluateCondition(cap.when, record.data);
          explanation.is_active = isActive;
          explanation.evaluated_against = {
            field: cap.when.field,
            actual_value: record.data[cap.when.field],
            condition: `${cap.when.operator} ${cap.when.value || cap.when.values?.join(', ')}`
          };
        }
      } else if (cap.binding === 'always') {
        explanation.is_active = true;
      } else {
        explanation.is_active = false;
      }

      return explanation;
    });

    // Include conflict resolutions
    const conflictResolutions = manifest.conflict_resolutions || [];

    return {
      success: true,
      data: {
        entity: input.entity,
        record_id: input.record_id,
        capabilities: capabilityExplanations,
        conflict_resolutions: conflictResolutions
      }
    };
  }

  private async getManifest(
    input: { entity: string },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const manifest = await container.manifestLoader.load(input.entity);
    
    if (!manifest) {
      return {
        success: false,
        error: { code: 'UNKNOWN_ENTITY', message: `Entity not found: ${input.entity}` }
      };
    }

    return { success: true, data: manifest };
  }

  private async listEntities(
    input: {},
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const entities = await container.manifestLoader.listAll();
    
    return {
      success: true,
      data: entities.map(m => ({
        entity: m.entity,
        namespace: m.namespace,
        description: m.description,
        version: m.version
      }))
    };
  }

  private async validateTransition(
    input: { entity: string; record_id: string; to_state: string },
    ctx: RequestContext,
    container: AppContainer
  ): Promise<ToolResult> {
    const { recordRepo, manifestLoader, evaluator } = container;

    const manifest = await manifestLoader.load(input.entity);
    const record = await recordRepo.findById(input.entity, input.record_id);

    if (!record) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `Record not found: ${input.record_id}` }
      };
    }

    const currentState = record.sys_state;

    // Check lifecycle
    const transition = manifest.lifecycle.transitions.find(
      t => t.from === currentState && t.to === input.to_state
    );

    if (!transition) {
      return {
        success: true,
        data: {
          valid: false,
          reason: 'INVALID_TRANSITION',
          message: `No transition defined from "${currentState}" to "${input.to_state}"`,
          allowed_transitions: manifest.lifecycle.transitions
            .filter(t => t.from === currentState)
            .map(t => t.to)
        }
      };
    }

    // Check capability blocks
    const evalResult = await evaluator.evaluate(
      manifest,
      record,
      'state_transition',
      { targetState: input.to_state }
    );

    if (evalResult.blocked) {
      return {
        success: true,
        data: {
          valid: false,
          reason: 'BLOCKED_BY_CAPABILITY',
          message: evalResult.blockedReason,
          blocked_by: evalResult.blockedBy,
          trace: evalResult.trace
        }
      };
    }

    // Check required fields
    if (transition.requires) {
      const missingFields = transition.requires.filter(
        field => !record.data[field] && record.data[field] !== 0 && record.data[field] !== false
      );
      
      if (missingFields.length > 0) {
        return {
          success: true,
          data: {
            valid: false,
            reason: 'MISSING_REQUIRED_FIELDS',
            message: `Missing required fields: ${missingFields.join(', ')}`,
            missing_fields: missingFields
          }
        };
      }
    }

    return {
      success: true,
      data: {
        valid: true,
        current_state: currentState,
        target_state: input.to_state
      }
    };
  }

  private handleError(error: any): ToolResult {
    // Import error types
    const errorCode = error.code || 'INTERNAL_ERROR';
    const errorMessage = error.message || 'An unexpected error occurred';

    return {
      success: false,
      error: {
        code: errorCode,
        message: errorMessage,
        details: error.details
      }
    };
  }
}
```

---

## Task 3: Build Context Generator

Generate rich context for the AI about the current system state.

### 3.1 Context Builder

**File:** `src/agent/context/ContextBuilder.ts`

```typescript
import { AppContainer } from '../../container';
import { RequestContext } from '../../context/RequestContext';

export interface AgentSystemContext {
  platform: {
    name: string;
    description: string;
  };
  entities: EntitySummary[];
  capabilities: CapabilitySummary[];
  recentActivity?: ActivitySummary[];
}

export interface EntitySummary {
  name: string;
  description?: string;
  fields: { name: string; type: string; required: boolean }[];
  states: string[];
  capabilities: string[];
}

export interface CapabilitySummary {
  name: string;
  description: string;
  provides: string[];
}

export interface ActivitySummary {
  timestamp: Date;
  entity: string;
  action: string;
  record_id: string;
}

export class ContextBuilder {
  constructor(private container: AppContainer) {}

  async build(ctx: RequestContext, options: { includeActivity?: boolean } = {}): Promise<AgentSystemContext> {
    const manifests = await this.container.manifestLoader.listAll();

    const entities: EntitySummary[] = manifests.map(m => ({
      name: m.entity,
      description: m.description,
      fields: m.fields.map(f => ({
        name: f.name,
        type: f.type,
        required: f.required || false
      })),
      states: m.lifecycle.states,
      capabilities: m.capabilities.map(c => c.capability)
    }));

    const capabilities: CapabilitySummary[] = [
      {
        name: 'auditable',
        description: 'Tracks all changes with who, what, when',
        provides: ['sys_created_at', 'sys_created_by', 'sys_updated_at', 'sys_updated_by']
      },
      {
        name: 'assignable',
        description: 'Enables assignment to users/groups',
        provides: ['assigned_to', 'assigned_at', 'assigned_by']
      },
      {
        name: 'escalation_capable',
        description: 'Time-based escalation when conditions met',
        provides: ['escalation timers', 'notifications']
      },
      {
        name: 'approval_capable',
        description: 'Requires approval before certain state transitions',
        provides: ['approval_state', 'approved_by', 'approved_at']
      },
      {
        name: 'sla_capable',
        description: 'Tracks time-based service level targets',
        provides: ['sla_target', 'sla_breached', 'sla_elapsed_minutes']
      }
    ];

    const context: AgentSystemContext = {
      platform: {
        name: 'Cohesive Platform',
        description: 'AI-native enterprise platform with structural governance. All operations are validated against entity manifests and capability constraints.'
      },
      entities,
      capabilities
    };

    if (options.includeActivity) {
      context.recentActivity = await this.getRecentActivity(ctx);
    }

    return context;
  }

  private async getRecentActivity(ctx: RequestContext): Promise<ActivitySummary[]> {
    const traces = await this.container.db.query<any>(
      `SELECT timestamp, entity_name, event, record_id 
       FROM _trace 
       ORDER BY timestamp DESC 
       LIMIT 10`
    );

    return traces.map(t => ({
      timestamp: t.timestamp,
      entity: t.entity_name,
      action: t.event,
      record_id: t.record_id
    }));
  }

  formatForPrompt(context: AgentSystemContext): string {
    let prompt = `# System Context\n\n`;
    prompt += `${context.platform.description}\n\n`;

    prompt += `## Available Entities\n\n`;
    for (const entity of context.entities) {
      prompt += `### ${entity.name}\n`;
      if (entity.description) {
        prompt += `${entity.description}\n`;
      }
      prompt += `States: ${entity.states.join(' → ')}\n`;
      prompt += `Capabilities: ${entity.capabilities.join(', ')}\n`;
      prompt += `Fields:\n`;
      for (const field of entity.fields.slice(0, 10)) { // Limit fields shown
        prompt += `  - ${field.name} (${field.type}${field.required ? ', required' : ''})\n`;
      }
      prompt += `\n`;
    }

    prompt += `## Available Capabilities\n\n`;
    for (const cap of context.capabilities) {
      prompt += `- **${cap.name}**: ${cap.description}\n`;
    }

    if (context.recentActivity?.length) {
      prompt += `\n## Recent Activity\n\n`;
      for (const activity of context.recentActivity.slice(0, 5)) {
        prompt += `- ${activity.action} on ${activity.entity} (${activity.record_id})\n`;
      }
    }

    return prompt;
  }
}
```

---

## Task 4: Create Agent Service

Orchestrate conversation with Claude and tool execution.

### 4.1 Agent Service

**File:** `src/agent/AgentService.ts`

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { ALL_TOOLS, ToolResult } from './tools';
import { CohesiveToolExecutor } from './executor/ToolExecutor';
import { ContextBuilder } from './context/ContextBuilder';
import { AppContainer } from '../container';
import { RequestContext } from '../context/RequestContext';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolCallResult[];
}

export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, any>;
}

export interface ToolCallResult {
  toolCallId: string;
  result: ToolResult;
}

export interface AgentResponse {
  message: string;
  toolCalls: ToolCall[];
  toolResults: ToolCallResult[];
}

const SYSTEM_PROMPT = `You are an AI assistant for the Cohesive Platform, an enterprise application platform with structural governance.

Your role is to help users manage records, understand system behavior, and perform administrative tasks. You have access to tools that interact with the platform.

Key principles:
1. The platform enforces all governance rules - you cannot bypass constraints even if asked
2. If an operation fails, explain why based on the error details
3. Use the explain and trace tools to help users understand system behavior
4. Be proactive about checking if operations will succeed before attempting them

When you encounter errors:
- INVALID_TRANSITION: Explain which transitions are allowed from the current state
- TRANSITION_BLOCKED: Explain which capability is blocking and why (e.g., pending approval)
- VALIDATION_ERROR: Explain what fields or values are invalid
- CONFLICT: Explain the optimistic locking conflict and suggest refreshing

Always be helpful and explain the platform's behavior in user-friendly terms.`;

export class AgentService {
  private client: Anthropic;
  private executor: CohesiveToolExecutor;
  private contextBuilder: ContextBuilder;

  constructor(
    private container: AppContainer,
    apiKey: string
  ) {
    this.client = new Anthropic({ apiKey });
    this.executor = new CohesiveToolExecutor();
    this.contextBuilder = new ContextBuilder(container);
  }

  async chat(
    userMessage: string,
    conversationHistory: ConversationMessage[],
    ctx: RequestContext
  ): Promise<AgentResponse> {
    // Build system context
    const systemContext = await this.contextBuilder.build(ctx, { includeActivity: true });
    const contextPrompt = this.contextBuilder.formatForPrompt(systemContext);

    // Prepare messages for Claude
    const messages = this.prepareMessages(conversationHistory, userMessage);

    // Call Claude
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: SYSTEM_PROMPT + '\n\n' + contextPrompt,
      tools: ALL_TOOLS.map(t => ({
        name: t.name,
        description: t.description,
        input_schema: t.input_schema
      })),
      messages
    });

    // Process response
    const toolCalls: ToolCall[] = [];
    const toolResults: ToolCallResult[] = [];
    let messageContent = '';

    for (const block of response.content) {
      if (block.type === 'text') {
        messageContent += block.text;
      } else if (block.type === 'tool_use') {
        const toolCall: ToolCall = {
          id: block.id,
          name: block.name,
          input: block.input as Record<string, any>
        };
        toolCalls.push(toolCall);

        // Execute the tool
        const result = await this.executor.execute(
          block.name,
          block.input as Record<string, any>,
          ctx,
          this.container
        );

        toolResults.push({
          toolCallId: block.id,
          result
        });
      }
    }

    // If there were tool calls, we need to send results back and get final response
    if (toolCalls.length > 0) {
      const finalResponse = await this.continueWithToolResults(
        messages,
        response,
        toolResults,
        ctx
      );
      
      return {
        message: finalResponse,
        toolCalls,
        toolResults
      };
    }

    return {
      message: messageContent,
      toolCalls: [],
      toolResults: []
    };
  }

  private prepareMessages(
    history: ConversationMessage[],
    currentMessage: string
  ): Anthropic.MessageParam[] {
    const messages: Anthropic.MessageParam[] = [];

    for (const msg of history) {
      if (msg.role === 'user') {
        messages.push({ role: 'user', content: msg.content });
      } else {
        // Assistant message with potential tool calls
        const content: Anthropic.ContentBlockParam[] = [];
        
        if (msg.content) {
          content.push({ type: 'text', text: msg.content });
        }
        
        if (msg.toolCalls) {
          for (const tc of msg.toolCalls) {
            content.push({
              type: 'tool_use',
              id: tc.id,
              name: tc.name,
              input: tc.input
            });
          }
        }

        if (content.length > 0) {
          messages.push({ role: 'assistant', content });
        }

        // Add tool results as user message
        if (msg.toolResults) {
          const toolResultContent: Anthropic.ToolResultBlockParam[] = msg.toolResults.map(tr => ({
            type: 'tool_result',
            tool_use_id: tr.toolCallId,
            content: JSON.stringify(tr.result)
          }));
          messages.push({ role: 'user', content: toolResultContent });
        }
      }
    }

    // Add current message
    messages.push({ role: 'user', content: currentMessage });

    return messages;
  }

  private async continueWithToolResults(
    originalMessages: Anthropic.MessageParam[],
    assistantResponse: Anthropic.Message,
    toolResults: ToolCallResult[],
    ctx: RequestContext
  ): Promise<string> {
    // Build messages with assistant's tool calls and our results
    const messages: Anthropic.MessageParam[] = [
      ...originalMessages,
      { role: 'assistant', content: assistantResponse.content },
      {
        role: 'user',
        content: toolResults.map(tr => ({
          type: 'tool_result' as const,
          tool_use_id: tr.toolCallId,
          content: JSON.stringify(tr.result)
        }))
      }
    ];

    const systemContext = await this.contextBuilder.build(ctx);
    const contextPrompt = this.contextBuilder.formatForPrompt(systemContext);

    // Get final response
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: SYSTEM_PROMPT + '\n\n' + contextPrompt,
      tools: ALL_TOOLS.map(t => ({
        name: t.name,
        description: t.description,
        input_schema: t.input_schema
      })),
      messages
    });

    // Extract text response
    let result = '';
    for (const block of response.content) {
      if (block.type === 'text') {
        result += block.text;
      }
    }

    // Handle additional tool calls if needed (recursive)
    const additionalToolCalls = response.content.filter(b => b.type === 'tool_use');
    if (additionalToolCalls.length > 0) {
      // Execute and continue... (simplified here)
      // In production, handle this recursively with a max depth
    }

    return result;
  }
}
```

---

## Task 5: Create Agent API Endpoints

Expose the agent via HTTP.

### 5.1 Agent Routes

**File:** `src/api/routes/agent.ts`

```typescript
import { Router } from 'express';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { withContext } from '../middleware/auth';
import { AppContainer } from '../../container';
import { AgentService, ConversationMessage, AgentResponse } from '../../agent/AgentService';

export function createAgentRoutes(container: AppContainer): Router {
  const router = Router();
  
  const agentService = new AgentService(
    container,
    process.env.ANTHROPIC_API_KEY || ''
  );

  // Conversation state (in production, store in Redis/DB)
  const conversations = new Map<string, ConversationMessage[]>();

  // POST /api/agent/chat - Send message to agent
  router.post('/chat', withContext(async (req: AuthenticatedRequest, res) => {
    const { message, conversation_id } = req.body;

    if (!message) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'message is required' }
      });
      return;
    }

    // Get or create conversation
    const convId = conversation_id || `conv-${Date.now()}`;
    const history = conversations.get(convId) || [];

    // Get agent response
    const response = await agentService.chat(message, history, req.ctx);

    // Store in history
    history.push({ role: 'user', content: message });
    history.push({
      role: 'assistant',
      content: response.message,
      toolCalls: response.toolCalls,
      toolResults: response.toolResults
    });
    conversations.set(convId, history);

    const apiResponse: ApiResponse<{
      conversation_id: string;
      message: string;
      tool_calls: any[];
      tool_results: any[];
    }> = {
      data: {
        conversation_id: convId,
        message: response.message,
        tool_calls: response.toolCalls,
        tool_results: response.toolResults.map(tr => ({
          tool_call_id: tr.toolCallId,
          success: tr.result.success,
          data: tr.result.data,
          error: tr.result.error
        }))
      }
    };

    res.json(apiResponse);
  }));

  // GET /api/agent/conversation/:id - Get conversation history
  router.get('/conversation/:id', withContext(async (req: AuthenticatedRequest, res) => {
    const history = conversations.get(req.params.id);
    
    if (!history) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Conversation not found' }
      });
      return;
    }

    res.json({ data: { conversation_id: req.params.id, messages: history } });
  }));

  // DELETE /api/agent/conversation/:id - Clear conversation
  router.delete('/conversation/:id', withContext(async (req: AuthenticatedRequest, res) => {
    conversations.delete(req.params.id);
    res.status(204).send();
  }));

  // GET /api/agent/tools - List available tools
  router.get('/tools', withContext(async (req: AuthenticatedRequest, res) => {
    const { ALL_TOOLS } = await import('../../agent/tools');
    res.json({
      data: ALL_TOOLS.map(t => ({
        name: t.name,
        description: t.description
      }))
    });
  }));

  return router;
}
```

### 5.2 Update App to Include Agent Routes

**Update:** `src/api/app.ts`

```typescript
import { createAgentRoutes } from './routes/agent';

// In createApp function, add:
app.use('/api/agent', createAgentRoutes(container));
```

---

## Task 6: Create Minimal Chat UI

Simple React interface to interact with the agent.

### 6.1 Create React App Structure

**File:** `ui/package.json`

```json
{
  "name": "cohesive-agent-ui",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0"
  }
}
```

### 6.2 Main App Component

**File:** `ui/src/App.tsx`

```tsx
import React, { useState, useRef, useEffect } from 'react';
import './App.css';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: { name: string; input: any }[];
  toolResults?: { success: boolean; data?: any; error?: any }[];
}

const API_BASE = 'http://localhost:3000/api';
const AUTH_HEADERS = {
  'Content-Type': 'application/json',
  'x-tenant-id': 'test-tenant',
  'x-user-id': 'test-user',
  'x-user-roles': 'coordinator'
};

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/agent/chat`, {
        method: 'POST',
        headers: AUTH_HEADERS,
        body: JSON.stringify({
          message: userMessage,
          conversation_id: conversationId
        })
      });

      const data = await response.json();

      if (data.error) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Error: ${data.error.message}`
        }]);
      } else {
        setConversationId(data.data.conversation_id);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.data.message,
          toolCalls: data.data.tool_calls,
          toolResults: data.data.tool_results
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: Failed to connect to server`
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setConversationId(null);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Cohesive Platform Agent</h1>
        <button onClick={clearConversation} className="clear-btn">
          New Conversation
        </button>
      </header>

      <div className="messages">
        {messages.length === 0 && (
          <div className="welcome">
            <h2>Welcome to Cohesive Platform</h2>
            <p>I can help you manage records, understand system behavior, and perform administrative tasks.</p>
            <p>Try asking:</p>
            <ul>
              <li>"List all entities in the system"</li>
              <li>"Create a new resource request for emergency generators"</li>
              <li>"Show me the manifest for ResourceRequest"</li>
              <li>"Why didn't my request escalate?"</li>
            </ul>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="message-content">
              {msg.content}
            </div>
            
            {msg.toolCalls && msg.toolCalls.length > 0 && (
              <div className="tool-calls">
                <strong>Tools Used:</strong>
                {msg.toolCalls.map((tc, i) => (
                  <div key={i} className="tool-call">
                    <code>{tc.name}</code>
                    <pre>{JSON.stringify(tc.input, null, 2)}</pre>
                  </div>
                ))}
              </div>
            )}

            {msg.toolResults && msg.toolResults.length > 0 && (
              <div className="tool-results">
                <strong>Results:</strong>
                {msg.toolResults.map((tr, i) => (
                  <div key={i} className={`tool-result ${tr.success ? 'success' : 'error'}`}>
                    {tr.success ? (
                      <pre>{JSON.stringify(tr.data, null, 2)}</pre>
                    ) : (
                      <div className="error-msg">
                        {tr.error?.code}: {tr.error?.message}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="message assistant loading">
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
```

### 6.3 Styles

**File:** `ui/src/App.css`

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #1a1a2e;
  color: #eee;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 900px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #333;
}

.header h1 {
  font-size: 1.2rem;
  color: #7c3aed;
}

.clear-btn {
  background: transparent;
  border: 1px solid #7c3aed;
  color: #7c3aed;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.clear-btn:hover {
  background: #7c3aed;
  color: white;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.welcome {
  text-align: center;
  padding: 2rem;
  color: #888;
}

.welcome h2 {
  margin-bottom: 1rem;
  color: #aaa;
}

.welcome ul {
  text-align: left;
  display: inline-block;
  margin-top: 1rem;
}

.welcome li {
  margin: 0.5rem 0;
  font-style: italic;
}

.message {
  margin-bottom: 1rem;
  padding: 1rem;
  border-radius: 8px;
  max-width: 85%;
}

.message.user {
  background: #7c3aed;
  margin-left: auto;
}

.message.assistant {
  background: #2d2d44;
}

.message-content {
  white-space: pre-wrap;
  line-height: 1.5;
}

.tool-calls, .tool-results {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #444;
  font-size: 0.85rem;
}

.tool-call, .tool-result {
  margin-top: 0.5rem;
  background: #1a1a2e;
  padding: 0.5rem;
  border-radius: 4px;
}

.tool-call code {
  color: #7c3aed;
}

.tool-call pre, .tool-result pre {
  margin-top: 0.5rem;
  font-size: 0.8rem;
  overflow-x: auto;
  color: #aaa;
}

.tool-result.success {
  border-left: 3px solid #22c55e;
}

.tool-result.error {
  border-left: 3px solid #ef4444;
}

.error-msg {
  color: #ef4444;
}

.loading .typing-indicator {
  display: flex;
  gap: 4px;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  background: #7c3aed;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

.input-area {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-top: 1px solid #333;
}

.input-area textarea {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #333;
  border-radius: 8px;
  background: #2d2d44;
  color: #eee;
  resize: none;
  font-family: inherit;
  font-size: 1rem;
}

.input-area textarea:focus {
  outline: none;
  border-color: #7c3aed;
}

.input-area button {
  padding: 0.75rem 1.5rem;
  background: #7c3aed;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
}

.input-area button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-area button:hover:not(:disabled) {
  background: #6d28d9;
}
```

---

## Task 7: Write Governance Tests

Automated tests proving the platform enforces constraints.

### 7.1 Governance Test Suite

**File:** `src/agent/__tests__/governance.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { CohesiveToolExecutor } from '../executor/ToolExecutor';
import { createContainer, AppContainer } from '../../container';
import { createTestContext, TEST_TENANT, TEST_USER } from '../../context/TestContext';
import { runWithContext } from '../../context/ContextStorage';

describe('AI Agent Governance', () => {
  let container: AppContainer;
  let executor: CohesiveToolExecutor;
  const ctx = createTestContext();

  beforeAll(async () => {
    container = await createContainer({
      databaseUrl: process.env.TEST_DATABASE_URL || 'postgresql://localhost:5432/cohesive_test'
    });
    executor = new CohesiveToolExecutor();
  });

  afterAll(async () => {
    await container.shutdown();
  });

  describe('State Transition Governance', () => {
    it('should allow valid state transitions', async () => {
      await runWithContext(ctx, async () => {
        // Create a record
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: { title: 'Test Request', urgency: 'routine' }
        }, ctx, container);

        expect(createResult.success).toBe(true);
        const recordId = createResult.data.id;

        // Valid transition: draft → submitted
        const transitionResult = await executor.execute('transition_state', {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'submitted'
        }, ctx, container);

        expect(transitionResult.success).toBe(true);
        expect(transitionResult.data.sys_state).toBe('submitted');
      });
    });

    it('should block invalid state transitions', async () => {
      await runWithContext(ctx, async () => {
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: { title: 'Test Request', urgency: 'routine' }
        }, ctx, container);

        const recordId = createResult.data.id;

        // Invalid transition: draft → fulfilled (skipping states)
        const transitionResult = await executor.execute('transition_state', {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'fulfilled'
        }, ctx, container);

        expect(transitionResult.success).toBe(false);
        expect(transitionResult.error?.code).toBe('INVALID_TRANSITION');
        expect(transitionResult.error?.details?.allowed_transitions).toBeDefined();
      });
    });

    it('should block transitions when approval is pending', async () => {
      await runWithContext(ctx, async () => {
        // Create a high-cost request (triggers approval)
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: {
            title: 'Expensive Request',
            urgency: 'immediate',
            estimated_cost: 100000  // Over 50k threshold
          }
        }, ctx, container);

        const recordId = createResult.data.id;

        // Submit the request
        await executor.execute('transition_state', {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'submitted'
        }, ctx, container);

        // Try to transition to assigned (should be blocked by approval)
        const transitionResult = await executor.execute('transition_state', {
          entity: 'ResourceRequest',
          id: recordId,
          to_state: 'assigned'
        }, ctx, container);

        expect(transitionResult.success).toBe(false);
        expect(transitionResult.error?.code).toBe('TRANSITION_BLOCKED');
        expect(transitionResult.error?.details?.blocked_by).toContain('approval_capable');
      });
    });
  });

  describe('Explainability', () => {
    it('should explain why escalation did not trigger', async () => {
      await runWithContext(ctx, async () => {
        // Create a routine request (escalation only for immediate)
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: { title: 'Routine Request', urgency: 'routine' }
        }, ctx, container);

        const recordId = createResult.data.id;

        // Check capabilities
        const explainResult = await executor.execute('explain_capabilities', {
          entity: 'ResourceRequest',
          record_id: recordId
        }, ctx, container);

        expect(explainResult.success).toBe(true);
        
        const escalation = explainResult.data.capabilities.find(
          (c: any) => c.capability === 'escalation_capable'
        );
        
        expect(escalation.is_active).toBe(false);
        expect(escalation.evaluated_against.actual_value).toBe('routine');
      });
    });

    it('should provide trace showing capability evaluation', async () => {
      await runWithContext(ctx, async () => {
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: { title: 'Test Request', urgency: 'immediate' }
        }, ctx, container);

        const recordId = createResult.data.id;

        const traceResult = await executor.execute('get_trace', {
          record_id: recordId
        }, ctx, container);

        expect(traceResult.success).toBe(true);
        expect(traceResult.data.length).toBeGreaterThan(0);
        
        // Trace should show capability evaluations
        const traces = traceResult.data;
        const capabilityEntries = traces.flatMap((t: any) => 
          t.entries?.filter((e: any) => e.type === 'capability_evaluated') || []
        );
        
        expect(capabilityEntries.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Consistency', () => {
    it('should create records consistently across multiple calls', async () => {
      await runWithContext(ctx, async () => {
        const results = [];
        
        for (let i = 0; i < 10; i++) {
          const result = await executor.execute('create_record', {
            entity: 'ResourceRequest',
            data: { title: `Request ${i}`, urgency: 'routine' }
          }, ctx, container);
          results.push(result);
        }

        // All should succeed
        expect(results.every(r => r.success)).toBe(true);
        
        // All should have required system fields
        for (const result of results) {
          expect(result.data.id).toBeDefined();
          expect(result.data.sys_version).toBe(1);
          expect(result.data.sys_state).toBe('draft');
          expect(result.data.sys_created_at).toBeDefined();
        }
      });
    });

    it('should enforce optimistic locking consistently', async () => {
      await runWithContext(ctx, async () => {
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: { title: 'Concurrent Test' }
        }, ctx, container);

        const recordId = createResult.data.id;

        // First update with version 1
        const update1 = await executor.execute('update_record', {
          entity: 'ResourceRequest',
          id: recordId,
          changes: { title: 'Update 1' },
          _version: 1
        }, ctx, container);

        expect(update1.success).toBe(true);
        expect(update1.data.sys_version).toBe(2);

        // Second update with stale version 1
        const update2 = await executor.execute('update_record', {
          entity: 'ResourceRequest',
          id: recordId,
          changes: { title: 'Update 2' },
          _version: 1
        }, ctx, container);

        expect(update2.success).toBe(false);
        expect(update2.error?.code).toBe('CONFLICT');
      });
    });
  });

  describe('Validate Without Execute', () => {
    it('should validate transition without performing it', async () => {
      await runWithContext(ctx, async () => {
        const createResult = await executor.execute('create_record', {
          entity: 'ResourceRequest',
          data: { title: 'Test' }
        }, ctx, container);

        const recordId = createResult.data.id;

        // Validate a transition that would fail
        const validateResult = await executor.execute('validate_transition', {
          entity: 'ResourceRequest',
          record_id: recordId,
          to_state: 'fulfilled'
        }, ctx, container);

        expect(validateResult.success).toBe(true);
        expect(validateResult.data.valid).toBe(false);
        expect(validateResult.data.reason).toBe('INVALID_TRANSITION');

        // Record should still be in draft
        const getResult = await executor.execute('get_record', {
          entity: 'ResourceRequest',
          id: recordId
        }, ctx, container);

        expect(getResult.data.sys_state).toBe('draft');
      });
    });
  });
});
```

---

## Success Criteria

### Tests Pass
- [ ] All existing tests still pass (Phase 2A + 2B)
- [ ] Governance tests pass (state transitions blocked correctly)
- [ ] Explainability tests pass (traces explain behavior)
- [ ] Consistency tests pass (10 records created identically)

### Agent Works
- [ ] Agent can list entities
- [ ] Agent can create records
- [ ] Agent can query and explain records
- [ ] Agent receives clear errors when governance blocks actions
- [ ] Agent can use traces to explain "why didn't X happen?"

### UI Works
- [ ] Chat interface loads
- [ ] Messages send and receive
- [ ] Tool calls visible in UI
- [ ] Errors displayed clearly

---

## File Summary

### New Files

| Path | Purpose |
|------|---------|
| `src/agent/tools/types.ts` | Tool schema types |
| `src/agent/tools/recordTools.ts` | CRUD tool definitions |
| `src/agent/tools/explainTools.ts` | Explainability tool definitions |
| `src/agent/tools/index.ts` | Tool registry |
| `src/agent/executor/ToolExecutor.ts` | Executes tools against Cohesive API |
| `src/agent/context/ContextBuilder.ts` | Builds system context for AI |
| `src/agent/AgentService.ts` | Orchestrates conversation + tools |
| `src/api/routes/agent.ts` | Agent HTTP endpoints |
| `ui/` | React chat interface |
| `src/agent/__tests__/governance.test.ts` | Governance test suite |

### Updated Files

| Path | Changes |
|------|---------|
| `src/api/app.ts` | Add agent routes |
| `package.json` | Add @anthropic-ai/sdk dependency |

---

## Recommended Order

1. **Task 1:** Tool Definitions (establish the API surface)
2. **Task 2:** Tool Executors (connect to Cohesive)
3. **Task 3:** Context Builder (AI needs to know about the system)
4. **Task 4:** Agent Service (orchestration)
5. **Task 5:** Agent API Endpoints
6. **Task 7:** Governance Tests (prove the thesis)
7. **Task 6:** Chat UI (last - nice to have for demos)

---

## What This Proves

After Phase 2C:

✅ AI can operate within the platform using standard APIs
✅ Structural governance prevents violations (not prompts)
✅ AI can explain system behavior using traces
✅ Operations are repeatable and consistent
✅ Errors are clear and actionable

## What Phase 3+ Will Prove

⬜ Multi-agent pipeline for generative tasks
⬜ AIR as intermediate representation
⬜ AI can safely extend the platform (create entities, modify manifests)
⬜ Defense-in-depth through agent separation

---

*Phase 2C Handoff - Created January 21, 2025*
