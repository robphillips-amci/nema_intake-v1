# Phase 3: Multi-Agent Pipeline

**Goal:** Prove AI can safely EXTEND the platform (create entities, modify manifests) through a multi-agent pipeline with defense-in-depth validation.

**Prerequisites:** Phase 2C complete (333 tests, single agent proven)

**Estimated Effort:** 5-7 days

---

## The Thesis We're Testing

> A multi-agent pipeline with separated concerns can safely generate and deploy platform configuration, with each agent unable to bypass validation performed by others.

**Phase 2C proved:** AI can operate within existing governance.
**Phase 3 proves:** AI can safely extend the platform itself.

---

## Why Multi-Agent?

A single agent creating manifests has a problem: **who watches the watchman?**

```
Single Agent (dangerous):
User: "Create a shelter entity"
  ↓
AI generates manifest
  ↓
AI validates its own work  ← Can't trust this!
  ↓
AI deploys
```

Multi-agent solves this with **separation of concerns**:

```
Multi-Agent (safe):
User: "Create a shelter entity"
  ↓
Planner Agent → Intent (what to build)
  ↓
Validator Agent → Is intent safe?  ← Different agent!
  ↓
Implementer Agent → Manifest (how to build)
  ↓
Validator Agent → Is manifest valid?  ← Same validator, different check
  ↓
Human Review Gate (DEFAULT: REQUIRED)  ← Trust is earned, not assumed
  ↓
Executor Agent → Deploy (uses Phase 2C tools)
```

**Key insight:** The Implementer cannot validate its own output. The Validator cannot generate. The Executor cannot skip human review. Separation makes collusion impossible.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ORCHESTRATOR                                   │
│  Manages pipeline flow, enforces handoff rules, tracks state                │
└─────────────────────────────────────────────────────────────────────────────┘
        │              │                │               │              │              │
        ▼              ▼                ▼               ▼              ▼              ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│   PLANNER   │ │  VALIDATOR  │ │ IMPLEMENTER │ │  VALIDATOR  │ │   HUMAN     │ │  EXECUTOR   │
│             │ │   (Intent)  │ │             │ │  (Output)   │ │   REVIEW    │ │             │
│ Generates   │ │ Checks:     │ │ Generates:  │ │ Checks:     │ │ DEFAULT ON  │ │ Deploys:    │
│ AIR intent  │ │ - Safe?     │ │ - Manifest  │ │ - Schema?   │ │ Approve or  │ │ - Uses 2C   │
│ from NL     │ │ - Allowed?  │ │ - Migration │ │ - Conflicts?│ │ reject with │ │   tools     │
│             │ │ - Complete? │ │             │ │ - Security? │ │ comments    │ │             │
└─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘
        │              │                │               │              │              │
        ▼              ▼                ▼               ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    AUDIT LOG (immutable)                                    │
│  Every agent action recorded: who, what, when, input, output, decision                      │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Human Review: Default ON

Human review is **required by default**. This is a safety-critical decision:

- AI-generated configuration affects the entire platform
- Trust must be earned through demonstrated reliability
- Humans remain in the loop until confidence is established

**Opt-out requires:**
1. Explicit tenant/org setting (`allow_auto_deploy: true`)
2. Admin-level permissions
3. Audit log entry recording who enabled it and when

```typescript
interface PipelineConfig {
  requireHumanReview: boolean;  // Default: true
  autoDeployEnabled: boolean;   // Default: false - requires admin to enable
  autoDeployEnabledBy?: string; // Who turned it on
  autoDeployEnabledAt?: Date;   // When
}
```

---

## Agent Intermediate Representation (AIR)

AIR is the structured format agents use to communicate intent. It's NOT a manifest — it's a higher-level description that can be validated before implementation.

### AIR Schema

```typescript
interface AIR {
  version: '1.0';
  intent: {
    action: 'create_entity' | 'modify_entity' | 'add_capability' | 'remove_capability';
    description: string;  // Human-readable summary
  };
  
  // For create_entity / modify_entity
  entity?: {
    name: string;
    namespace: string;
    description: string;
    
    fields: AIRField[];
    
    lifecycle?: {
      states: string[];
      initial: string;
      transitions: { from: string; to: string; requires?: string[] }[];
    };
    
    capabilities?: AIRCapabilityBinding[];
  };
  
  // Metadata
  requestedBy: string;
  requestedAt: string;
  reasoning: string;  // Why the AI made these choices
}

interface AIRField {
  name: string;
  type: FieldType;
  description: string;
  required: boolean;
  
  // Type-specific
  values?: string[];        // For enum
  references?: string;      // For reference
  default?: any;
}

interface AIRCapabilityBinding {
  capability: string;
  binding: 'always' | 'conditional' | 'never';
  when?: Condition;
  config?: Record<string, any>;
  reasoning: string;  // Why this capability was chosen
}
```

### Example AIR

User: *"Create an entity to track shelter capacity with beds, location, and status"*

```json
{
  "version": "1.0",
  "intent": {
    "action": "create_entity",
    "description": "Create ShelterCapacity entity to track shelter beds and availability"
  },
  "entity": {
    "name": "ShelterCapacity",
    "namespace": "emergency_management",
    "description": "Tracks real-time capacity and availability of emergency shelters",
    "fields": [
      {
        "name": "shelter_name",
        "type": "string",
        "description": "Name of the shelter facility",
        "required": true
      },
      {
        "name": "location",
        "type": "string",
        "description": "Physical address of the shelter",
        "required": true
      },
      {
        "name": "total_beds",
        "type": "integer",
        "description": "Total bed capacity",
        "required": true
      },
      {
        "name": "available_beds",
        "type": "integer",
        "description": "Currently available beds",
        "required": true
      },
      {
        "name": "status",
        "type": "enum",
        "description": "Operational status of the shelter",
        "required": true,
        "values": ["closed", "open", "at_capacity", "overflow"]
      },
      {
        "name": "jurisdiction_id",
        "type": "reference",
        "description": "Jurisdiction responsible for this shelter",
        "required": true,
        "references": "Jurisdiction"
      }
    ],
    "lifecycle": {
      "states": ["draft", "active", "closed"],
      "initial": "draft",
      "transitions": [
        { "from": "draft", "to": "active" },
        { "from": "active", "to": "closed" },
        { "from": "closed", "to": "active" }
      ]
    },
    "capabilities": [
      {
        "capability": "auditable",
        "binding": "always",
        "reasoning": "All shelter changes must be tracked for compliance"
      },
      {
        "capability": "assignable",
        "binding": "always",
        "reasoning": "Shelters need clear ownership for management"
      }
    ]
  },
  "requestedBy": "user-123",
  "requestedAt": "2025-01-22T04:00:00Z",
  "reasoning": "User requested shelter tracking. Added jurisdiction reference for proper chain of command. Status enum covers standard shelter states. Audit trail required for FEMA compliance."
}
```

---

## Agent Definitions

### 1. Planner Agent

**Purpose:** Transform natural language into structured AIR intent.

**Allowed to:**
- Read existing manifests (for context)
- Generate AIR documents
- Ask clarifying questions

**NOT allowed to:**
- Validate its own output
- Generate actual manifests
- Execute any changes

**System Prompt:**
```
You are the Planner Agent. Your job is to understand what the user wants and express it as a structured AIR (Agent Intermediate Representation) document.

RULES:
1. Generate AIR, not manifests
2. Include your reasoning for every decision
3. If the request is ambiguous, ASK - don't guess
4. Reference existing entities when appropriate
5. You cannot validate or execute - that's for other agents

OUTPUT: Always output valid AIR JSON wrapped in ```air blocks.
```

**Tools:**
- `list_entities` — See what exists
- `get_manifest` — Understand existing entity structure
- `submit_air` — Pass AIR to Validator

---

### 2. Validator Agent

**Purpose:** Check if AIR/Manifest is safe, valid, and allowed.

**Allowed to:**
- Read AIR documents
- Read manifests
- Check against policy rules
- Approve or reject with reasons

**NOT allowed to:**
- Modify AIR or manifests
- Generate anything
- Execute changes

**Validation Checks:**

For AIR (Intent Validation):
```typescript
interface IntentValidation {
  // Safety checks
  noDestructivePatterns: boolean;     // No "delete all", "drop table"
  noEscalationOfPrivilege: boolean;   // No admin capabilities without approval
  noSensitiveDataExposure: boolean;   // No PII in inappropriate places
  
  // Completeness checks
  allRequiredFieldsPresent: boolean;
  lifecycleIsCoherent: boolean;       // Can reach all states, no orphans
  referencesExist: boolean;           // Referenced entities exist
  
  // Policy checks
  withinUserPermissions: boolean;     // User can create this type
  namespaceAllowed: boolean;          // User can use this namespace
  capabilitiesAllowed: boolean;       // Requested capabilities are permitted
}
```

For Manifest (Output Validation):
```typescript
interface ManifestValidation {
  // Schema checks
  schemaValid: boolean;               // Matches manifest schema
  typesCorrect: boolean;              // Field types are valid
  enumsHaveValues: boolean;           // All enums have options
  
  // Conflict checks
  noCapabilityConflicts: boolean;     // Run conflict detector
  noFieldNameCollisions: boolean;     // No duplicate field names
  
  // Security checks
  noSqlInjectionRisks: boolean;       // Field names are safe
  noCodeInDefaults: boolean;          // Default values are data, not code
}
```

**System Prompt:**
```
You are the Validator Agent. Your job is to check if AIR intents and generated manifests are safe, valid, and allowed.

RULES:
1. You can ONLY approve or reject - never modify
2. Provide specific reasons for rejection
3. Check ALL validation rules, not just some
4. When in doubt, reject and explain why
5. You cannot generate or execute - only validate

OUTPUT: Validation result with pass/fail and detailed findings.
```

**Tools:**
- `validate_air` — Check AIR against policy rules
- `validate_manifest` — Check manifest against schema + conflicts
- `check_permissions` — Verify user can perform action
- `approve` — Pass to next stage
- `reject` — Return with reasons

---

### 3. Implementer Agent

**Purpose:** Transform validated AIR into actual manifest YAML.

**Allowed to:**
- Read validated AIR
- Read existing manifests (for patterns)
- Generate manifest YAML

**NOT allowed to:**
- Modify AIR
- Validate its output
- Execute changes

**System Prompt:**
```
You are the Implementer Agent. Your job is to transform validated AIR into a proper Cohesive manifest.

RULES:
1. Follow the AIR exactly - don't add things not in the AIR
2. Use consistent patterns from existing manifests
3. Include all required manifest sections
4. Generate valid YAML only
5. You cannot validate or execute - that's for other agents

OUTPUT: Valid manifest YAML wrapped in ```yaml blocks.
```

**Tools:**
- `get_air` — Read the validated AIR
- `get_manifest` — See patterns from existing manifests
- `submit_manifest` — Pass manifest to Validator

---

### 4. Executor Agent

**Purpose:** Deploy validated manifests using Phase 2C tools.

**Allowed to:**
- Read validated manifests
- Use Phase 2C tools to deploy
- Report results

**NOT allowed to:**
- Modify manifests
- Skip validation
- Deploy unvalidated content

**System Prompt:**
```
You are the Executor Agent. Your job is to deploy validated manifests to the platform.

RULES:
1. ONLY deploy manifests that have passed validation
2. Use the platform tools - don't bypass them
3. Report exactly what happened
4. If deployment fails, report the error - don't retry automatically

OUTPUT: Deployment result with success/failure and details.
```

**Tools:**
- `deploy_manifest` — Deploy to platform
- `verify_deployment` — Check entity is working
- `rollback` — Undo if needed

---

## Task 1: Define AIR Schema

**File:** `src/air/types.ts`

```typescript
export interface AIR {
  version: '1.0';
  intent: AIRIntent;
  entity?: AIREntity;
  modification?: AIRModification;
  requestedBy: string;
  requestedAt: string;
  reasoning: string;
}

export interface AIRIntent {
  action: 'create_entity' | 'modify_entity' | 'add_capability' | 'remove_capability' | 'add_field' | 'modify_field';
  description: string;
}

export interface AIREntity {
  name: string;
  namespace: string;
  description: string;
  fields: AIRField[];
  lifecycle?: AIRLifecycle;
  capabilities?: AIRCapabilityBinding[];
}

export interface AIRField {
  name: string;
  type: string;
  description: string;
  required: boolean;
  values?: string[];
  references?: string;
  default?: any;
}

export interface AIRLifecycle {
  states: string[];
  initial: string;
  transitions: AIRTransition[];
}

export interface AIRTransition {
  from: string;
  to: string;
  requires?: string[];
}

export interface AIRCapabilityBinding {
  capability: string;
  binding: 'always' | 'conditional' | 'never';
  when?: AIRCondition;
  config?: Record<string, any>;
  reasoning: string;
}

export interface AIRCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'in' | 'not_in' | 'greater_than' | 'less_than';
  value?: any;
  values?: any[];
}

export interface AIRModification {
  targetEntity: string;
  changes: AIRChange[];
}

export interface AIRChange {
  type: 'add_field' | 'modify_field' | 'remove_field' | 'add_capability' | 'remove_capability';
  field?: AIRField;
  capability?: AIRCapabilityBinding;
  reasoning: string;
}
```

---

## Task 2: Create Orchestrator

The orchestrator manages pipeline flow and enforces handoffs.

**File:** `src/pipeline/Orchestrator.ts`

```typescript
import { AIR } from '../air/types';
import { EntityManifest } from '../manifest/types';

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
  requireHumanReview: boolean;  // Default: true
  autoDeployEnabled: boolean;   // Default: false
  autoDeployEnabledBy?: string;
  autoDeployEnabledAt?: Date;
}

export interface PipelineState {
  id: string;
  stage: PipelineStage;
  userRequest: string;
  requestedBy: string;
  startedAt: Date;
  requiresReview: boolean;  // Captured from config at pipeline start
  
  // Artifacts produced at each stage
  air?: AIR;
  airValidation?: ValidationResult;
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
  input?: any;
  output?: any;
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
      requireHumanReview: true,  // DEFAULT: Human review required
      autoDeployEnabled: false,
      ...config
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
      history: [{
        timestamp: new Date(),
        stage: 'planning',
        agent: 'orchestrator',
        action: 'pipeline_started',
        input: { userRequest, requestedBy, requiresReview: this.config.requireHumanReview }
      }]
    };
    
    this.state.set(id, state);
    return id;
  }

  async submitAIR(pipelineId: string, air: AIR, agent: string): Promise<void> {
    const state = this.getState(pipelineId);
    
    this.assertStage(state, 'planning');
    this.assertAgent(agent, 'planner');
    
    state.air = air;
    state.stage = 'intent_validation';
    this.addEvent(state, {
      timestamp: new Date(),
      stage: 'planning',
      agent,
      action: 'air_submitted',
      output: air
    });
  }

  async submitIntentValidation(
    pipelineId: string, 
    result: ValidationResult, 
    agent: string
  ): Promise<void> {
    const state = this.getState(pipelineId);
    
    this.assertStage(state, 'intent_validation');
    this.assertAgent(agent, 'validator');
    
    state.airValidation = result;
    
    if (result.valid) {
      state.stage = 'implementation';
      this.addEvent(state, {
        timestamp: new Date(),
        stage: 'intent_validation',
        agent,
        action: 'intent_approved',
        output: result,
        decision: 'approve'
      });
    } else {
      state.stage = 'rejected';
      state.rejectionReason = result.summary;
      this.addEvent(state, {
        timestamp: new Date(),
        stage: 'intent_validation',
        agent,
        action: 'intent_rejected',
        output: result,
        decision: 'reject',
        reason: result.summary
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
      output: manifest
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
        decision: 'approve'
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
        reason: result.summary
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
      reason: approval.comments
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
      decision: 'reject',
      reason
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
      reason: result.error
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
```

---

## Task 3: Create Validator Agent Logic

**File:** `src/pipeline/agents/ValidatorAgent.ts`

```typescript
import { AIR, AIRField, AIRCapabilityBinding } from '../../air/types';
import { EntityManifest } from '../../manifest/types';
import { ValidationResult, ValidationCheck } from '../Orchestrator';
import { SchemaValidator } from '../../validation/SchemaValidator';

export class ValidatorAgent {
  private schemaValidator: SchemaValidator;
  private allowedCapabilities = [
    'auditable', 'assignable', 'escalation_capable', 
    'approval_capable', 'sla_capable'
  ];

  constructor(
    private existingEntities: () => Promise<string[]>,
    private getManifest: (entity: string) => Promise<EntityManifest | null>
  ) {
    this.schemaValidator = new SchemaValidator();
  }

  async validateIntent(air: AIR): Promise<ValidationResult> {
    const checks: ValidationCheck[] = [];

    // Safety checks
    checks.push(await this.checkNoDestructivePatterns(air));
    checks.push(await this.checkNoPrivilegeEscalation(air));
    checks.push(this.checkNoSensitiveDataExposure(air));

    // Completeness checks
    checks.push(this.checkRequiredFieldsPresent(air));
    checks.push(this.checkLifecycleCoherence(air));
    checks.push(await this.checkReferencesExist(air));

    // Policy checks
    checks.push(this.checkCapabilitiesAllowed(air));
    checks.push(this.checkEntityNameValid(air));
    checks.push(this.checkFieldNamesValid(air));

    const errors = checks.filter(c => !c.passed && c.severity === 'error');
    const warnings = checks.filter(c => !c.passed && c.severity === 'warning');

    return {
      valid: errors.length === 0,
      checks,
      summary: errors.length > 0
        ? `Intent rejected: ${errors.map(e => e.message).join('; ')}`
        : warnings.length > 0
        ? `Intent approved with warnings: ${warnings.map(w => w.message).join('; ')}`
        : 'Intent approved'
    };
  }

  async validateManifest(manifest: EntityManifest): Promise<ValidationResult> {
    const checks: ValidationCheck[] = [];

    // Schema checks
    checks.push(this.checkManifestSchema(manifest));
    checks.push(this.checkFieldTypesValid(manifest));
    checks.push(this.checkEnumsHaveValues(manifest));

    // Conflict checks
    checks.push(await this.checkNoCapabilityConflicts(manifest));
    checks.push(this.checkNoFieldNameCollisions(manifest));

    // Security checks
    checks.push(this.checkNoSqlInjectionRisks(manifest));
    checks.push(this.checkNoCodeInDefaults(manifest));

    const errors = checks.filter(c => !c.passed && c.severity === 'error');

    return {
      valid: errors.length === 0,
      checks,
      summary: errors.length > 0
        ? `Manifest rejected: ${errors.map(e => e.message).join('; ')}`
        : 'Manifest approved'
    };
  }

  // === Intent Validation Checks ===

  private async checkNoDestructivePatterns(air: AIR): Promise<ValidationCheck> {
    const dangerous = ['delete_all', 'drop', 'truncate', 'destroy'];
    const description = air.intent.description.toLowerCase();
    
    const found = dangerous.some(d => description.includes(d));
    
    return {
      name: 'no_destructive_patterns',
      passed: !found,
      message: found 
        ? 'Intent contains potentially destructive patterns'
        : 'No destructive patterns found',
      severity: 'error'
    };
  }

  private async checkNoPrivilegeEscalation(air: AIR): Promise<ValidationCheck> {
    const adminCapabilities = ['admin', 'superuser', 'bypass_validation'];
    
    const requestedCaps = air.entity?.capabilities?.map(c => c.capability) || [];
    const escalation = requestedCaps.some(c => 
      adminCapabilities.includes(c.toLowerCase())
    );

    return {
      name: 'no_privilege_escalation',
      passed: !escalation,
      message: escalation
        ? 'Intent requests elevated privileges'
        : 'No privilege escalation detected',
      severity: 'error'
    };
  }

  private checkNoSensitiveDataExposure(air: AIR): ValidationCheck {
    const sensitivePatterns = ['password', 'ssn', 'social_security', 'credit_card'];
    
    const fields = air.entity?.fields || [];
    const sensitive = fields.filter(f => 
      sensitivePatterns.some(p => f.name.toLowerCase().includes(p))
    );

    if (sensitive.length > 0) {
      return {
        name: 'no_sensitive_data_exposure',
        passed: false,
        message: `Sensitive fields detected without encryption: ${sensitive.map(f => f.name).join(', ')}`,
        severity: 'warning'
      };
    }

    return {
      name: 'no_sensitive_data_exposure',
      passed: true,
      message: 'No unprotected sensitive data patterns',
      severity: 'info'
    };
  }

  private checkRequiredFieldsPresent(air: AIR): ValidationCheck {
    if (!air.entity) {
      return {
        name: 'required_fields_present',
        passed: air.intent.action !== 'create_entity',
        message: 'Entity definition missing for create action',
        severity: 'error'
      };
    }

    const hasName = !!air.entity.name;
    const hasFields = air.entity.fields && air.entity.fields.length > 0;
    
    return {
      name: 'required_fields_present',
      passed: hasName && hasFields,
      message: !hasName ? 'Entity name is required' : 
               !hasFields ? 'At least one field is required' : 
               'All required fields present',
      severity: 'error'
    };
  }

  private checkLifecycleCoherence(air: AIR): ValidationCheck {
    const lifecycle = air.entity?.lifecycle;
    if (!lifecycle) {
      return {
        name: 'lifecycle_coherence',
        passed: true,
        message: 'No lifecycle defined (will use default)',
        severity: 'info'
      };
    }

    // Check initial state exists
    if (!lifecycle.states.includes(lifecycle.initial)) {
      return {
        name: 'lifecycle_coherence',
        passed: false,
        message: `Initial state '${lifecycle.initial}' not in states list`,
        severity: 'error'
      };
    }

    // Check all transition states exist
    for (const t of lifecycle.transitions) {
      if (!lifecycle.states.includes(t.from)) {
        return {
          name: 'lifecycle_coherence',
          passed: false,
          message: `Transition 'from' state '${t.from}' not in states list`,
          severity: 'error'
        };
      }
      if (!lifecycle.states.includes(t.to)) {
        return {
          name: 'lifecycle_coherence',
          passed: false,
          message: `Transition 'to' state '${t.to}' not in states list`,
          severity: 'error'
        };
      }
    }

    // Check all states are reachable (simplified)
    const reachable = new Set([lifecycle.initial]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const t of lifecycle.transitions) {
        if (reachable.has(t.from) && !reachable.has(t.to)) {
          reachable.add(t.to);
          changed = true;
        }
      }
    }

    const unreachable = lifecycle.states.filter(s => !reachable.has(s));
    if (unreachable.length > 0) {
      return {
        name: 'lifecycle_coherence',
        passed: false,
        message: `Unreachable states: ${unreachable.join(', ')}`,
        severity: 'warning'
      };
    }

    return {
      name: 'lifecycle_coherence',
      passed: true,
      message: 'Lifecycle is coherent',
      severity: 'info'
    };
  }

  private async checkReferencesExist(air: AIR): Promise<ValidationCheck> {
    const fields = air.entity?.fields || [];
    const refFields = fields.filter(f => f.type === 'reference' && f.references);
    
    if (refFields.length === 0) {
      return {
        name: 'references_exist',
        passed: true,
        message: 'No references to check',
        severity: 'info'
      };
    }

    const existing = await this.existingEntities();
    const missing = refFields.filter(f => !existing.includes(f.references!));

    return {
      name: 'references_exist',
      passed: missing.length === 0,
      message: missing.length > 0
        ? `Referenced entities don't exist: ${missing.map(f => f.references).join(', ')}`
        : 'All referenced entities exist',
      severity: 'error'
    };
  }

  private checkCapabilitiesAllowed(air: AIR): ValidationCheck {
    const requested = air.entity?.capabilities?.map(c => c.capability) || [];
    const disallowed = requested.filter(c => !this.allowedCapabilities.includes(c));

    return {
      name: 'capabilities_allowed',
      passed: disallowed.length === 0,
      message: disallowed.length > 0
        ? `Disallowed capabilities: ${disallowed.join(', ')}`
        : 'All requested capabilities are allowed',
      severity: 'error'
    };
  }

  private checkEntityNameValid(air: AIR): ValidationCheck {
    const name = air.entity?.name;
    if (!name) {
      return {
        name: 'entity_name_valid',
        passed: false,
        message: 'Entity name is required',
        severity: 'error'
      };
    }

    // PascalCase check
    const pascalCase = /^[A-Z][a-zA-Z0-9]*$/;
    if (!pascalCase.test(name)) {
      return {
        name: 'entity_name_valid',
        passed: false,
        message: `Entity name '${name}' must be PascalCase`,
        severity: 'error'
      };
    }

    // No reserved words
    const reserved = ['Entity', 'Record', 'System', 'Admin', 'User'];
    if (reserved.includes(name)) {
      return {
        name: 'entity_name_valid',
        passed: false,
        message: `Entity name '${name}' is reserved`,
        severity: 'error'
      };
    }

    return {
      name: 'entity_name_valid',
      passed: true,
      message: 'Entity name is valid',
      severity: 'info'
    };
  }

  private checkFieldNamesValid(air: AIR): ValidationCheck {
    const fields = air.entity?.fields || [];
    const snakeCase = /^[a-z][a-z0-9_]*$/;
    
    const invalid = fields.filter(f => !snakeCase.test(f.name));

    return {
      name: 'field_names_valid',
      passed: invalid.length === 0,
      message: invalid.length > 0
        ? `Invalid field names (must be snake_case): ${invalid.map(f => f.name).join(', ')}`
        : 'All field names are valid',
      severity: 'error'
    };
  }

  // === Manifest Validation Checks ===

  private checkManifestSchema(manifest: EntityManifest): ValidationCheck {
    const required = ['entity', 'fields', 'lifecycle'];
    const missing = required.filter(k => !(k in manifest));

    return {
      name: 'manifest_schema',
      passed: missing.length === 0,
      message: missing.length > 0
        ? `Missing required manifest sections: ${missing.join(', ')}`
        : 'Manifest schema is valid',
      severity: 'error'
    };
  }

  private checkFieldTypesValid(manifest: EntityManifest): ValidationCheck {
    const validTypes = [
      'string', 'text', 'number', 'integer', 'currency', 'boolean',
      'date', 'datetime', 'enum', 'reference', 'array', 'object', 'json'
    ];

    const invalid = manifest.fields.filter(f => !validTypes.includes(f.type));

    return {
      name: 'field_types_valid',
      passed: invalid.length === 0,
      message: invalid.length > 0
        ? `Invalid field types: ${invalid.map(f => `${f.name}:${f.type}`).join(', ')}`
        : 'All field types are valid',
      severity: 'error'
    };
  }

  private checkEnumsHaveValues(manifest: EntityManifest): ValidationCheck {
    const enums = manifest.fields.filter(f => f.type === 'enum');
    const missing = enums.filter(f => !f.values || f.values.length === 0);

    return {
      name: 'enums_have_values',
      passed: missing.length === 0,
      message: missing.length > 0
        ? `Enum fields without values: ${missing.map(f => f.name).join(', ')}`
        : 'All enum fields have values',
      severity: 'error'
    };
  }

  private async checkNoCapabilityConflicts(manifest: EntityManifest): Promise<ValidationCheck> {
    // Use existing conflict detector from Phase 2A
    // For now, simplified check
    const capabilities = manifest.capabilities?.map(c => c.capability) || [];
    
    // Check for known conflicts without resolution
    const hasEscalation = capabilities.includes('escalation_capable');
    const hasApproval = capabilities.includes('approval_capable');
    
    if (hasEscalation && hasApproval) {
      const hasResolution = manifest.conflict_resolutions?.some(r =>
        r.capabilities.includes('escalation_capable') &&
        r.capabilities.includes('approval_capable')
      );
      
      if (!hasResolution) {
        return {
          name: 'no_capability_conflicts',
          passed: false,
          message: 'escalation_capable and approval_capable require conflict resolution',
          severity: 'error'
        };
      }
    }

    return {
      name: 'no_capability_conflicts',
      passed: true,
      message: 'No capability conflicts detected',
      severity: 'info'
    };
  }

  private checkNoFieldNameCollisions(manifest: EntityManifest): ValidationCheck {
    const names = manifest.fields.map(f => f.name);
    const duplicates = names.filter((n, i) => names.indexOf(n) !== i);

    return {
      name: 'no_field_name_collisions',
      passed: duplicates.length === 0,
      message: duplicates.length > 0
        ? `Duplicate field names: ${[...new Set(duplicates)].join(', ')}`
        : 'No duplicate field names',
      severity: 'error'
    };
  }

  private checkNoSqlInjectionRisks(manifest: EntityManifest): ValidationCheck {
    const dangerous = /[;'"\\]/;
    
    const riskyNames = manifest.fields.filter(f => dangerous.test(f.name));

    return {
      name: 'no_sql_injection_risks',
      passed: riskyNames.length === 0,
      message: riskyNames.length > 0
        ? `Field names contain dangerous characters: ${riskyNames.map(f => f.name).join(', ')}`
        : 'No SQL injection risks in field names',
      severity: 'error'
    };
  }

  private checkNoCodeInDefaults(manifest: EntityManifest): ValidationCheck {
    const codePatterns = [/function/, /=>/, /\$\{/, /eval/, /exec/];
    
    for (const field of manifest.fields) {
      if (field.default !== undefined && typeof field.default === 'string') {
        for (const pattern of codePatterns) {
          if (pattern.test(field.default)) {
            return {
              name: 'no_code_in_defaults',
              passed: false,
              message: `Field '${field.name}' has code-like default value`,
              severity: 'error'
            };
          }
        }
      }
    }

    return {
      name: 'no_code_in_defaults',
      passed: true,
      message: 'No code detected in default values',
      severity: 'info'
    };
  }
}
```

---

## Task 4: Create Planner Agent

**File:** `src/pipeline/agents/PlannerAgent.ts`

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { AIR } from '../../air/types';
import { EntityManifest } from '../../manifest/types';

const PLANNER_SYSTEM_PROMPT = `You are the Planner Agent for the Cohesive Platform. Your job is to understand user requests and transform them into structured AIR (Agent Intermediate Representation) documents.

## Your Capabilities
- Read existing entity manifests to understand the system
- Generate AIR documents describing what to build
- Ask clarifying questions when requests are ambiguous

## Your Limitations
- You CANNOT validate your own output
- You CANNOT generate actual manifests
- You CANNOT execute any changes
- You CANNOT fabricate information the user didn't provide

## AIR Structure
An AIR document describes INTENT, not implementation:
- What entity to create/modify
- What fields it needs
- What capabilities it should have
- WHY you made each decision (reasoning)

## Rules
1. If the user's request is unclear, ASK before generating AIR
2. Include reasoning for every decision
3. Reference existing entities when relevant
4. Use snake_case for field names
5. Use PascalCase for entity names
6. Always include description fields for documentation

## Output Format
When you have enough information, output AIR as JSON in an \`\`\`air code block.
If you need clarification, ask questions in plain text.`;

export class PlannerAgent {
  private client: Anthropic;

  constructor(
    apiKey: string,
    private listEntities: () => Promise<{ entity: string; description?: string }[]>,
    private getManifest: (entity: string) => Promise<EntityManifest | null>
  ) {
    this.client = new Anthropic({ apiKey });
  }

  async plan(
    userRequest: string,
    conversationHistory: { role: 'user' | 'assistant'; content: string }[] = []
  ): Promise<{ air?: AIR; clarification?: string }> {
    // Get context about existing entities
    const entities = await this.listEntities();
    const contextPrompt = this.buildContextPrompt(entities);

    const messages: Anthropic.MessageParam[] = [
      ...conversationHistory.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content
      })),
      { role: 'user', content: userRequest }
    ];

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: PLANNER_SYSTEM_PROMPT + '\n\n' + contextPrompt,
      messages
    });

    // Extract response text
    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('\n');

    // Check for AIR output
    const airMatch = text.match(/```air\n([\s\S]*?)\n```/);
    if (airMatch) {
      try {
        const air = JSON.parse(airMatch[1]) as AIR;
        return { air };
      } catch (e) {
        return { clarification: 'I generated an invalid AIR document. Let me try again. ' + text };
      }
    }

    // No AIR found - this is a clarification question
    return { clarification: text };
  }

  private buildContextPrompt(entities: { entity: string; description?: string }[]): string {
    if (entities.length === 0) {
      return '## Existing Entities\nNo entities exist yet.';
    }

    let prompt = '## Existing Entities\n';
    for (const e of entities) {
      prompt += `- **${e.entity}**: ${e.description || 'No description'}\n`;
    }
    return prompt;
  }
}
```

---

## Task 5: Create Implementer Agent

**File:** `src/pipeline/agents/ImplementerAgent.ts`

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { AIR } from '../../air/types';
import { EntityManifest } from '../../manifest/types';
import * as yaml from 'js-yaml';

const IMPLEMENTER_SYSTEM_PROMPT = `You are the Implementer Agent for the Cohesive Platform. Your job is to transform validated AIR documents into proper Cohesive manifest YAML.

## Your Capabilities
- Read validated AIR documents
- Read existing manifests for patterns
- Generate valid manifest YAML

## Your Limitations
- You CANNOT modify the AIR
- You CANNOT validate your output
- You CANNOT execute changes
- You must follow the AIR EXACTLY

## Manifest Structure
\`\`\`yaml
entity: EntityName
namespace: namespace_name
description: Human-readable description
version: "1.0"

fields:
  - name: field_name
    type: string|number|enum|reference|etc
    description: Field description
    required: true|false
    # For enums:
    values: [option1, option2]
    # For references:
    references: OtherEntity

lifecycle:
  states: [state1, state2, state3]
  initial: state1
  transitions:
    - from: state1
      to: state2
    - from: state2
      to: state3

capabilities:
  - capability: capability_name
    binding: always|conditional|never
    # For conditional:
    when:
      field: field_name
      operator: equals|in|greater_than|etc
      value: some_value
    config:
      key: value
\`\`\`

## Rules
1. Follow the AIR specification EXACTLY
2. Do not add fields or capabilities not in the AIR
3. Use consistent indentation (2 spaces)
4. Include all required manifest sections
5. Copy patterns from existing manifests when helpful

## Output Format
Output the manifest as YAML in a \`\`\`yaml code block.`;

export class ImplementerAgent {
  private client: Anthropic;

  constructor(
    apiKey: string,
    private getManifest: (entity: string) => Promise<EntityManifest | null>
  ) {
    this.client = new Anthropic({ apiKey });
  }

  async implement(air: AIR): Promise<EntityManifest> {
    // Get example manifest for patterns
    const existingManifests = await this.getExampleManifests();
    const contextPrompt = this.buildContextPrompt(existingManifests);

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: IMPLEMENTER_SYSTEM_PROMPT + '\n\n' + contextPrompt,
      messages: [{
        role: 'user',
        content: `Transform this AIR into a manifest:\n\n\`\`\`json\n${JSON.stringify(air, null, 2)}\n\`\`\``
      }]
    });

    // Extract YAML
    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('\n');

    const yamlMatch = text.match(/```yaml\n([\s\S]*?)\n```/);
    if (!yamlMatch) {
      throw new Error('Implementer did not produce valid YAML output');
    }

    const manifest = yaml.load(yamlMatch[1]) as EntityManifest;
    return manifest;
  }

  private async getExampleManifests(): Promise<EntityManifest[]> {
    const manifest = await this.getManifest('ResourceRequest');
    return manifest ? [manifest] : [];
  }

  private buildContextPrompt(manifests: EntityManifest[]): string {
    if (manifests.length === 0) {
      return '';
    }

    let prompt = '## Example Manifests\n\n';
    for (const m of manifests) {
      prompt += `### ${m.entity}\n\`\`\`yaml\n${yaml.dump(m)}\`\`\`\n\n`;
    }
    return prompt;
  }
}
```

---

## Task 6: Create Executor Agent

**File:** `src/pipeline/agents/ExecutorAgent.ts`

```typescript
import { EntityManifest } from '../../manifest/types';
import { CohesiveToolExecutor } from '../../agent/executor/ToolExecutor';
import { RequestContext } from '../../context/RequestContext';
import { AppContainer } from '../../container';
import { DeploymentResult } from '../Orchestrator';

export class ExecutorAgent {
  constructor(
    private container: AppContainer,
    private ctx: RequestContext
  ) {}

  async deploy(manifest: EntityManifest): Promise<DeploymentResult> {
    try {
      // Register the manifest
      await this.container.manifestLoader.register(manifest);

      // Verify it's accessible
      const loaded = await this.container.manifestLoader.load(manifest.entity);
      if (!loaded) {
        return {
          success: false,
          error: 'Manifest registration succeeded but verification failed'
        };
      }

      // Create the database table if using real DB
      // await this.container.ddlCompiler.createTable(manifest);

      return {
        success: true,
        entityName: manifest.entity
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  async rollback(entityName: string): Promise<void> {
    await this.container.manifestLoader.unregister(entityName);
  }

  async verify(entityName: string): Promise<boolean> {
    const manifest = await this.container.manifestLoader.load(entityName);
    return manifest !== null;
  }
}
```

---

## Task 7: Create Pipeline API

**File:** `src/api/routes/pipeline.ts`

```typescript
import { Router } from 'express';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { withContext } from '../middleware/auth';
import { AppContainer } from '../../container';
import { Orchestrator, PipelineState } from '../../pipeline/Orchestrator';
import { PlannerAgent } from '../../pipeline/agents/PlannerAgent';
import { ValidatorAgent } from '../../pipeline/agents/ValidatorAgent';
import { ImplementerAgent } from '../../pipeline/agents/ImplementerAgent';
import { ExecutorAgent } from '../../pipeline/agents/ExecutorAgent';

export function createPipelineRoutes(container: AppContainer): Router {
  const router = Router();
  const orchestrator = new Orchestrator();

  const apiKey = process.env.ANTHROPIC_API_KEY || '';

  // POST /api/pipeline/start - Start a new pipeline
  router.post('/start', withContext(async (req: AuthenticatedRequest, res) => {
    const { request } = req.body;

    if (!request) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'request is required' } });
      return;
    }

    const pipelineId = await orchestrator.startPipeline(request, req.ctx.user.id);

    res.json({
      data: {
        pipeline_id: pipelineId,
        stage: 'planning',
        message: 'Pipeline started. Use /plan to generate AIR.'
      }
    });
  }));

  // POST /api/pipeline/:id/plan - Run planner agent
  router.post('/:id/plan', withContext(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { clarification } = req.body; // Optional follow-up from user

    const state = orchestrator.getState(id);
    
    const planner = new PlannerAgent(
      apiKey,
      async () => {
        const manifests = await container.manifestLoader.listAll();
        return manifests.map(m => ({ entity: m.entity, description: m.description }));
      },
      (entity) => container.manifestLoader.load(entity)
    );

    const input = clarification || state.userRequest;
    const result = await planner.plan(input);

    if (result.air) {
      await orchestrator.submitAIR(id, result.air, 'planner');
      res.json({
        data: {
          pipeline_id: id,
          stage: 'intent_validation',
          air: result.air,
          message: 'AIR generated. Use /validate-intent to validate.'
        }
      });
    } else {
      res.json({
        data: {
          pipeline_id: id,
          stage: 'planning',
          clarification: result.clarification,
          message: 'Planner needs more information.'
        }
      });
    }
  }));

  // POST /api/pipeline/:id/validate-intent - Run validator on AIR
  router.post('/:id/validate-intent', withContext(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const state = orchestrator.getState(id);

    if (!state.air) {
      res.status(400).json({ error: { code: 'INVALID_STATE', message: 'No AIR to validate' } });
      return;
    }

    const validator = new ValidatorAgent(
      async () => {
        const manifests = await container.manifestLoader.listAll();
        return manifests.map(m => m.entity);
      },
      (entity) => container.manifestLoader.load(entity)
    );

    const result = await validator.validateIntent(state.air);
    await orchestrator.submitIntentValidation(id, result, 'validator');

    const newState = orchestrator.getState(id);

    res.json({
      data: {
        pipeline_id: id,
        stage: newState.stage,
        validation: result,
        message: result.valid 
          ? 'Intent validated. Use /implement to generate manifest.'
          : 'Intent rejected. See validation errors.'
      }
    });
  }));

  // POST /api/pipeline/:id/implement - Run implementer agent
  router.post('/:id/implement', withContext(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const state = orchestrator.getState(id);

    if (!state.air) {
      res.status(400).json({ error: { code: 'INVALID_STATE', message: 'No AIR to implement' } });
      return;
    }

    const implementer = new ImplementerAgent(
      apiKey,
      (entity) => container.manifestLoader.load(entity)
    );

    const manifest = await implementer.implement(state.air);
    await orchestrator.submitManifest(id, manifest, 'implementer');

    res.json({
      data: {
        pipeline_id: id,
        stage: 'output_validation',
        manifest,
        message: 'Manifest generated. Use /validate-output to validate.'
      }
    });
  }));

  // POST /api/pipeline/:id/validate-output - Run validator on manifest
  router.post('/:id/validate-output', withContext(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const state = orchestrator.getState(id);

    if (!state.manifest) {
      res.status(400).json({ error: { code: 'INVALID_STATE', message: 'No manifest to validate' } });
      return;
    }

    const validator = new ValidatorAgent(
      async () => {
        const manifests = await container.manifestLoader.listAll();
        return manifests.map(m => m.entity);
      },
      (entity) => container.manifestLoader.load(entity)
    );

    const result = await validator.validateManifest(state.manifest);
    await orchestrator.submitOutputValidation(id, result, 'validator');

    const newState = orchestrator.getState(id);

    res.json({
      data: {
        pipeline_id: id,
        stage: newState.stage,
        validation: result,
        message: result.valid 
          ? 'Manifest validated. Use /review to approve or /execute to deploy.'
          : 'Manifest rejected. See validation errors.'
      }
    });
  }));

  // POST /api/pipeline/:id/review - Human review (REQUIRED by default)
  router.post('/:id/review', withContext(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { approved, comments } = req.body;

    if (approved === undefined) {
      res.status(400).json({ 
        error: { code: 'VALIDATION_ERROR', message: 'approved (true/false) is required' } 
      });
      return;
    }

    if (approved) {
      await orchestrator.submitReviewApproval(id, {
        approvedBy: req.ctx.user.id,
        approvedAt: new Date(),
        comments
      });

      res.json({
        data: {
          pipeline_id: id,
          stage: 'execution',
          message: 'Human review approved. Use /execute to deploy.'
        }
      });
    } else {
      await orchestrator.submitReviewRejection(
        id,
        req.ctx.user.id,
        comments || 'Rejected by human reviewer'
      );

      res.json({
        data: {
          pipeline_id: id,
          stage: 'rejected',
          message: 'Human review rejected. Pipeline terminated.'
        }
      });
    }
  }));

  // POST /api/pipeline/:id/execute - Run executor agent
  router.post('/:id/execute', withContext(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const state = orchestrator.getState(id);

    if (!state.manifest) {
      res.status(400).json({ error: { code: 'INVALID_STATE', message: 'No manifest to deploy' } });
      return;
    }

    const executor = new ExecutorAgent(container, req.ctx);
    const result = await executor.deploy(state.manifest);
    await orchestrator.submitDeploymentResult(id, result, 'executor');

    const newState = orchestrator.getState(id);

    res.json({
      data: {
        pipeline_id: id,
        stage: newState.stage,
        result,
        message: result.success 
          ? `Entity '${result.entityName}' deployed successfully!`
          : `Deployment failed: ${result.error}`
      }
    });
  }));

  // GET /api/pipeline/:id - Get pipeline state
  router.get('/:id', withContext(async (req: AuthenticatedRequest, res) => {
    const state = orchestrator.getState(req.params.id);
    res.json({ data: state });
  }));

  // GET /api/pipeline/:id/audit - Get audit log
  router.get('/:id/audit', withContext(async (req: AuthenticatedRequest, res) => {
    const log = orchestrator.getAuditLog(req.params.id);
    res.json({ data: log });
  }));

  return router;
}
```

---

## Task 8: Write Pipeline Tests

**File:** `tests/pipeline/Orchestrator.test.ts`

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { Orchestrator } from '../../src/pipeline/Orchestrator';

describe('Pipeline Orchestrator', () => {
  let orchestrator: Orchestrator;

  beforeEach(() => {
    orchestrator = new Orchestrator();
  });

  describe('Stage Transitions', () => {
    it('should enforce stage order', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');
      
      // Cannot skip to implementation without AIR
      expect(() => 
        orchestrator.submitManifest(id, {} as any, 'implementer')
      ).toThrow('Invalid stage transition');
    });

    it('should enforce agent roles', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');
      
      // Implementer cannot submit AIR
      expect(() =>
        orchestrator.submitAIR(id, {} as any, 'implementer')
      ).toThrow('Wrong agent');
    });

    it('should complete happy path', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');
      
      // Planning
      await orchestrator.submitAIR(id, { 
        version: '1.0',
        intent: { action: 'create_entity', description: 'Test' },
        entity: { name: 'Test', namespace: 'test', description: 'Test', fields: [] },
        requestedBy: 'user-1',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test'
      } as any, 'planner');
      
      expect(orchestrator.getState(id).stage).toBe('intent_validation');

      // Intent validation
      await orchestrator.submitIntentValidation(id, {
        valid: true,
        checks: [],
        summary: 'OK'
      }, 'validator');
      
      expect(orchestrator.getState(id).stage).toBe('implementation');

      // Implementation
      await orchestrator.submitManifest(id, {
        entity: 'Test',
        fields: [],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] }
      } as any, 'implementer');
      
      expect(orchestrator.getState(id).stage).toBe('output_validation');

      // Output validation
      await orchestrator.submitOutputValidation(id, {
        valid: true,
        checks: [],
        summary: 'OK'
      }, 'validator');
      
      expect(orchestrator.getState(id).stage).toBe('review');

      // Review
      await orchestrator.submitReviewApproval(id, {
        approvedBy: 'admin',
        approvedAt: new Date()
      });
      
      expect(orchestrator.getState(id).stage).toBe('execution');

      // Execution
      await orchestrator.submitDeploymentResult(id, {
        success: true,
        entityName: 'Test'
      }, 'executor');
      
      expect(orchestrator.getState(id).stage).toBe('complete');
    });

    it('should reject on validation failure', async () => {
      const id = await orchestrator.startPipeline('Create shelter entity', 'user-1');
      
      await orchestrator.submitAIR(id, {} as any, 'planner');
      
      await orchestrator.submitIntentValidation(id, {
        valid: false,
        checks: [{ name: 'test', passed: false, message: 'Failed', severity: 'error' }],
        summary: 'Validation failed'
      }, 'validator');
      
      expect(orchestrator.getState(id).stage).toBe('rejected');
      expect(orchestrator.getState(id).rejectionReason).toBe('Validation failed');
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
  });
});
```

**File:** `tests/pipeline/ValidatorAgent.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { ValidatorAgent } from '../../src/pipeline/agents/ValidatorAgent';
import { AIR } from '../../src/air/types';

describe('ValidatorAgent', () => {
  const validator = new ValidatorAgent(
    async () => ['ResourceRequest', 'Jurisdiction'],
    async () => null
  );

  describe('Intent Validation', () => {
    it('should reject destructive patterns', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Delete all data' },
        entity: { name: 'Test', namespace: 'test', description: 'Test', fields: [] },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test'
      };

      const result = await validator.validateIntent(air);
      
      expect(result.valid).toBe(false);
      expect(result.checks.find(c => c.name === 'no_destructive_patterns')?.passed).toBe(false);
    });

    it('should reject invalid entity names', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: { name: 'invalid-name', namespace: 'test', description: 'Test', fields: [
          { name: 'title', type: 'string', description: 'Title', required: true }
        ]},
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test'
      };

      const result = await validator.validateIntent(air);
      
      expect(result.valid).toBe(false);
      expect(result.checks.find(c => c.name === 'entity_name_valid')?.passed).toBe(false);
    });

    it('should validate references exist', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: { 
          name: 'Test', 
          namespace: 'test', 
          description: 'Test', 
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
            { name: 'fake_ref', type: 'reference', description: 'Ref', required: false, references: 'NonExistent' }
          ]
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test'
      };

      const result = await validator.validateIntent(air);
      
      expect(result.valid).toBe(false);
      expect(result.checks.find(c => c.name === 'references_exist')?.passed).toBe(false);
    });

    it('should accept valid AIR', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create shelter tracker' },
        entity: { 
          name: 'ShelterCapacity', 
          namespace: 'emergency', 
          description: 'Tracks shelter capacity', 
          fields: [
            { name: 'name', type: 'string', description: 'Shelter name', required: true },
            { name: 'beds', type: 'integer', description: 'Bed count', required: true }
          ],
          lifecycle: {
            states: ['draft', 'active'],
            initial: 'draft',
            transitions: [{ from: 'draft', to: 'active' }]
          },
          capabilities: [
            { capability: 'auditable', binding: 'always', reasoning: 'Track changes' }
          ]
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'User requested shelter tracking'
      };

      const result = await validator.validateIntent(air);
      
      expect(result.valid).toBe(true);
    });
  });
});
```

---

## Success Criteria

### Tests Pass
- [ ] All existing tests still pass (333)
- [ ] Orchestrator tests pass (stage transitions, audit)
- [ ] Validator tests pass (intent + manifest validation)
- [ ] Integration tests pass (full pipeline)

### Pipeline Works
- [ ] Planner generates valid AIR from natural language
- [ ] Validator catches unsafe/invalid intents
- [ ] Implementer generates valid manifests from AIR
- [ ] Validator catches invalid manifests
- [ ] **Human review UI shows manifest diff and context**
- [ ] **Human can approve or reject with comments**
- [ ] Executor deploys manifests successfully
- [ ] Audit log captures all decisions including human review

### Security Holds
- [ ] Planner cannot validate its own output
- [ ] Implementer cannot validate its own output
- [ ] Executor cannot deploy unvalidated content
- [ ] **Executor cannot deploy without human approval (default)**
- [ ] Stage transitions enforce order
- [ ] Agent roles enforce separation

---

## Task 9: Human Review UI

The review step is **required by default**. Build a UI that makes review easy and informative.

### 9.1 Review Page Component

**File:** `ui/src/ReviewPage.tsx`

```tsx
import React, { useState, useEffect } from 'react';

interface ReviewPageProps {
  pipelineId: string;
}

export function ReviewPage({ pipelineId }: ReviewPageProps) {
  const [pipeline, setPipeline] = useState<any>(null);
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPipeline();
  }, [pipelineId]);

  const loadPipeline = async () => {
    const res = await fetch(`/api/pipeline/${pipelineId}`, {
      headers: authHeaders
    });
    const data = await res.json();
    setPipeline(data.data);
    setLoading(false);
  };

  const handleReview = async (approved: boolean) => {
    await fetch(`/api/pipeline/${pipelineId}/review`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ approved, comments })
    });
    loadPipeline();
  };

  if (loading) return <div>Loading...</div>;
  if (pipeline.stage !== 'review') return <div>Not in review stage</div>;

  return (
    <div className="review-page">
      <h1>Review Required</h1>
      
      <section className="review-section">
        <h2>Original Request</h2>
        <p className="user-request">{pipeline.userRequest}</p>
        <p className="meta">Requested by {pipeline.requestedBy} at {pipeline.startedAt}</p>
      </section>

      <section className="review-section">
        <h2>AI Intent (AIR)</h2>
        <pre className="code-block">{JSON.stringify(pipeline.air, null, 2)}</pre>
        <div className="validation-result">
          <span className="status pass">✓ Intent Validated</span>
          <ul>
            {pipeline.airValidation?.checks.map((c, i) => (
              <li key={i} className={c.passed ? 'pass' : 'fail'}>
                {c.passed ? '✓' : '✗'} {c.name}: {c.message}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="review-section">
        <h2>Generated Manifest</h2>
        <pre className="code-block yaml">{formatYaml(pipeline.manifest)}</pre>
        <div className="validation-result">
          <span className="status pass">✓ Manifest Validated</span>
          <ul>
            {pipeline.manifestValidation?.checks.map((c, i) => (
              <li key={i} className={c.passed ? 'pass' : 'fail'}>
                {c.passed ? '✓' : '✗'} {c.name}: {c.message}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="review-section">
        <h2>What Will Happen</h2>
        <ul className="impact-list">
          <li>New entity <strong>{pipeline.manifest?.entity}</strong> will be created</li>
          <li>{pipeline.manifest?.fields?.length} fields will be added</li>
          <li>{pipeline.manifest?.capabilities?.length || 0} capabilities will be bound</li>
          <li>Entity will be available for record creation immediately</li>
        </ul>
      </section>

      <section className="review-section">
        <h2>Your Review</h2>
        <textarea
          value={comments}
          onChange={e => setComments(e.target.value)}
          placeholder="Add comments (optional for approval, recommended for rejection)"
        />
        <div className="review-actions">
          <button className="reject" onClick={() => handleReview(false)}>
            ✗ Reject
          </button>
          <button className="approve" onClick={() => handleReview(true)}>
            ✓ Approve & Deploy
          </button>
        </div>
      </section>

      <section className="review-section">
        <h2>Audit Trail</h2>
        <ul className="audit-trail">
          {pipeline.history.map((event, i) => (
            <li key={i}>
              <span className="timestamp">{event.timestamp}</span>
              <span className="agent">{event.agent}</span>
              <span className="action">{event.action}</span>
              {event.decision && <span className={`decision ${event.decision}`}>{event.decision}</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
```

### 9.2 Review Notification

When a pipeline reaches review stage, notify the appropriate users:

```typescript
// In Orchestrator, after output validation passes:
if (result.valid) {
  state.stage = 'review';
  
  // Emit event for notification system
  this.emit('review_required', {
    pipelineId,
    requestedBy: state.requestedBy,
    entityName: state.manifest?.entity,
    summary: state.air?.intent.description
  });
}
```

### 9.3 Review Dashboard

Show all pipelines pending review:

**File:** `ui/src/ReviewDashboard.tsx`

```tsx
export function ReviewDashboard() {
  const [pendingReviews, setPendingReviews] = useState([]);

  useEffect(() => {
    loadPendingReviews();
  }, []);

  const loadPendingReviews = async () => {
    const res = await fetch('/api/pipeline?stage=review', { headers: authHeaders });
    const data = await res.json();
    setPendingReviews(data.data);
  };

  return (
    <div className="review-dashboard">
      <h1>Pending Reviews ({pendingReviews.length})</h1>
      
      {pendingReviews.length === 0 ? (
        <p>No pipelines awaiting review.</p>
      ) : (
        <ul className="review-list">
          {pendingReviews.map(p => (
            <li key={p.id}>
              <div className="review-item">
                <h3>{p.air?.entity?.name || 'Unknown Entity'}</h3>
                <p>{p.air?.intent.description}</p>
                <p className="meta">
                  Requested by {p.requestedBy} • {timeAgo(p.startedAt)}
                </p>
                <a href={`/review/${p.id}`}>Review Now →</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

---

## File Summary

### New Files

| Path | Purpose |
|------|---------|
| `src/air/types.ts` | AIR schema definitions |
| `src/pipeline/Orchestrator.ts` | Pipeline state management |
| `src/pipeline/agents/PlannerAgent.ts` | NL → AIR |
| `src/pipeline/agents/ValidatorAgent.ts` | Safety/validity checks |
| `src/pipeline/agents/ImplementerAgent.ts` | AIR → Manifest |
| `src/pipeline/agents/ExecutorAgent.ts` | Deploy manifest |
| `src/api/routes/pipeline.ts` | Pipeline HTTP endpoints |
| `ui/src/ReviewPage.tsx` | Human review interface (REQUIRED) |
| `ui/src/ReviewDashboard.tsx` | Pending reviews list |
| `tests/pipeline/*.test.ts` | Pipeline tests |

### Updated Files

| Path | Changes |
|------|---------|
| `src/api/server.ts` | Add pipeline routes |
| `ui/src/App.tsx` | Add review routes |
| `package.json` | Add js-yaml dependency |

---

## Recommended Order

1. **Task 1:** AIR schema (foundation)
2. **Task 2:** Orchestrator (state machine with review stage)
3. **Task 3:** Validator agent (safety checks)
4. **Task 8:** Tests for orchestrator + validator
5. **Task 4:** Planner agent
6. **Task 5:** Implementer agent
7. **Task 9:** Human Review UI (required default)
8. **Task 6:** Executor agent
9. **Task 7:** Pipeline API
10. Integration testing

---

## Example Usage

```
User: "Create an entity to track shelter capacity"

[Pipeline Start]
  → Planner: "I'll create a ShelterCapacity entity. What fields do you need?"

User: "beds, location, status"

[Planning]
  → Planner generates AIR with beds (integer), location (string), status (enum)
  
[Intent Validation]
  → Validator: ✅ Entity name valid, fields valid, no security issues
  
[Implementation]
  → Implementer generates manifest YAML
  
[Output Validation]
  → Validator: ✅ Schema valid, no conflicts, secure

[Human Review - REQUIRED]
  → Pipeline pauses, notification sent to reviewers
  → Reviewer sees: original request, AIR, manifest, all validation checks
  → Reviewer: "Looks good, approves with comment: 'Added for hurricane season prep'"
  
[Execution]
  → Executor deploys manifest
  → "ShelterCapacity entity is now available!"
  
[Audit Log]
  → Complete trail: user request → planner → validator → implementer → 
    validator → HUMAN APPROVAL (by: admin@county.gov) → executor → success
```

---

## Trust Model

```
┌─────────────────────────────────────────────────────────────────┐
│                    TRUST PROGRESSION                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Phase 1: Full Human Review (DEFAULT)                           │
│  └─ Every pipeline requires human approval                      │
│  └─ All decisions visible in review UI                          │
│  └─ Humans can reject with feedback                             │
│                                                                 │
│  Phase 2: Earned Trust (FUTURE - requires admin opt-in)         │
│  └─ After N successful reviewed deployments                     │
│  └─ Low-risk changes (add optional field) may skip review       │
│  └─ High-risk changes (new entity, capabilities) still reviewed │
│  └─ Always logged, always auditable                             │
│                                                                 │
│  Phase 3: Supervised Autonomy (FUTURE - requires proven track)  │
│  └─ Auto-deploy with human notification                         │
│  └─ Instant rollback capability                                 │
│  └─ Anomaly detection flags unusual patterns                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

The platform starts maximally cautious and only loosens constraints based on demonstrated reliability.

---

*Phase 3 Handoff - Created January 22, 2025*
