# Cohesive Platform - Claude Code Kickoff

## Project Context

Building an AI-native enterprise platform called **Cohesive** with a fundamentally different architecture:

**Core insight:** Most AI guardrails are advisory. Cohesive makes non-compliance *structurally impossible* — AI agents can only compose from pre-approved patterns, and all behaviors are declared in unified manifests.

**Key differentiator:** Instead of logic scattered across 16+ places (like ServiceNow), every behavior affecting an entity lives in a single, queryable **Behavior Manifest**.

## Stack

- **Runtime:** Node.js (LTS)
- **Language:** TypeScript (strict mode)
- **Database:** PostgreSQL 16
- **API:** Express or Fastify (your choice)
- **Testing:** Vitest or Jest

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                            │
│         (Entities defined by behavior manifests)                │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ Composed from
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   GOVERNANCE LAYER                              │
│   Pattern Registry │ Capability Contracts │ Validation Rules    │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ Executes within
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     ENGINE LAYER                                │
│        Capability Execution │ Trace Generation │ Storage        │
└─────────────────────────────────────────────────────────────────┘
```

## Core Concepts

### Behavior Manifest
Single source of truth for all behaviors affecting an entity:

```yaml
entity: ResourceRequest
namespace: emergency_management

capabilities:
  - capability: assignable
    binding: always
    config:
      assignment_rules: [jurisdiction_based]
      
  - capability: escalation_capable
    binding: conditional
    when:
      field: urgency
      operator: "=="
      value: immediate
    config:
      threshold_minutes: 15
      escalate_to: role:regional_coordinator

  - capability: auditable
    binding: always

fields:
  - name: title
    type: string
    required: true
  - name: urgency
    type: enum
    values: [routine, urgent, immediate]
    default: routine
  - name: assigned_to
    type: user_reference
  - name: requesting_jurisdiction
    type: reference
    target: Jurisdiction

lifecycle:
  states: [draft, submitted, assigned, in_progress, fulfilled, closed]
  initial: draft
  transitions:
    - from: draft
      to: submitted
      requires: [title, requesting_jurisdiction]
    - from: submitted
      to: assigned
      on: assignment_made
```

### Capabilities
Platform services that entities bind to. Each has:
- **Contract:** What the entity must provide
- **Behaviors:** What happens when activated
- **Interactions:** How it works with other capabilities

### Execution Trace
Complete record of what happened and why:

```typescript
interface TraceEntry {
  timestamp: Date;
  type: 'capability_evaluated' | 'capability_activated' | 'action_executed';
  capability?: string;
  detail: string;
  condition?: {
    expression: string;
    values: Record<string, any>;
    result: boolean;
  };
}
```

---

## Phase 1 Scope: Single Entity Proof

### What We're Building
One entity (ResourceRequest) with 3 capabilities to prove the architecture works.

### What We're NOT Building Yet
- AI generation pipeline
- Visual UI
- Multiple entities with relationships
- Full capability catalog
- Production security

---

## Suggested Project Structure

```
cohesive/
├── package.json
├── tsconfig.json
├── .env.example
├── docker-compose.yml          # Postgres for local dev
│
├── src/
│   ├── index.ts                # Entry point
│   │
│   ├── schema/                 # Type definitions
│   │   ├── manifest.ts         # Manifest schema types
│   │   ├── capability.ts       # Capability contract types
│   │   ├── trace.ts            # Execution trace types
│   │   └── validation.ts       # Validation result types
│   │
│   ├── capabilities/           # Capability implementations
│   │   ├── registry.ts         # Capability registry
│   │   ├── assignable.ts       # Assignment capability
│   │   ├── escalation.ts       # Escalation capability
│   │   └── auditable.ts        # Audit capability
│   │
│   ├── engine/                 # Core execution engine
│   │   ├── manifest-loader.ts  # Load and parse manifests
│   │   ├── evaluator.ts        # Evaluate which capabilities activate
│   │   ├── executor.ts         # Execute capability behaviors
│   │   └── tracer.ts           # Generate execution traces
│   │
│   ├── storage/                # Database layer
│   │   ├── db.ts               # Database connection
│   │   ├── manifests.ts        # Manifest CRUD
│   │   ├── records.ts          # Dynamic record storage
│   │   └── traces.ts           # Trace storage
│   │
│   ├── api/                    # REST API
│   │   ├── server.ts           # Express/Fastify setup
│   │   ├── routes/
│   │   │   ├── manifests.ts    # Manifest endpoints
│   │   │   ├── records.ts      # Record CRUD endpoints
│   │   │   └── traces.ts       # Trace query endpoints
│   │   └── middleware/
│   │
│   └── cli/                    # Optional CLI for testing
│       └── index.ts
│
├── manifests/                  # Sample manifest files
│   └── resource-request.yaml
│
├── tests/
│   ├── capabilities/
│   ├── engine/
│   └── scenarios/              # End-to-end tests
│
└── docs/
    └── LEARNINGS.md            # Running log of insights
```

---

## Task 1: Project Setup

Initialize the project with TypeScript, Postgres connection, and basic structure.

```bash
# Create project
mkdir cohesive && cd cohesive
npm init -y

# Install dependencies
npm install typescript @types/node tsx
npm install pg @types/pg
npm install express @types/express  # or fastify
npm install yaml zod               # manifest parsing & validation
npm install dotenv

# Dev dependencies
npm install -D vitest @types/jest
npm install -D prettier eslint

# Initialize TypeScript
npx tsc --init
```

**tsconfig.json** should have:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Task 2: Core Types

Define the TypeScript types for manifests, capabilities, and traces.

### Key Types to Define

```typescript
// src/schema/manifest.ts

export interface EntityManifest {
  entity: string;
  namespace: string;
  version?: string;
  
  fields: FieldDefinition[];
  capabilities: CapabilityBinding[];
  lifecycle?: LifecycleDefinition;
  validations?: ValidationRule[];
  automations?: AutomationRule[];
}

export interface FieldDefinition {
  name: string;
  type: 'string' | 'integer' | 'boolean' | 'enum' | 'reference' | 'user_reference' | 'timestamp';
  required?: boolean;
  default?: any;
  values?: string[];  // for enum
  target?: string;    // for reference
}

export interface CapabilityBinding {
  capability: string;
  binding: 'always' | 'conditional' | 'never';
  when?: Condition;
  config?: Record<string, any>;
}

export interface Condition {
  field: string;
  operator: '==' | '!=' | '>' | '<' | '>=' | '<=' | 'in' | 'not_in' | 'is_null' | 'is_not_null';
  value?: any;
  values?: any[];
}

export interface LifecycleDefinition {
  states: string[];
  initial: string;
  transitions: StateTransition[];
}

export interface StateTransition {
  from: string;
  to: string;
  requires?: string[];
  on?: string;
  auto?: boolean;
}
```

```typescript
// src/schema/capability.ts

export interface CapabilityContract {
  name: string;
  version: string;
  description: string;
  
  requires: {
    fields: RequiredField[];
  };
  
  provides: {
    fields: ProvidedField[];
    behaviors: string[];
    actions: string[];
  };
  
  interactions?: CapabilityInteraction[];
}

export interface RequiredField {
  name: string;
  type: string;
  description?: string;
  optional?: boolean;
}
```

```typescript
// src/schema/trace.ts

export interface ExecutionTrace {
  id: string;
  recordId: string;
  entityName: string;
  event: string;
  timestamp: Date;
  entries: TraceEntry[];
  duration_ms?: number;
}

export interface TraceEntry {
  timestamp: Date;
  type: 'capability_evaluated' | 'capability_activated' | 'capability_skipped' | 
        'condition_checked' | 'action_executed' | 'action_scheduled';
  capability?: string;
  detail: string;
  condition?: {
    expression: string;
    values: Record<string, any>;
    result: boolean;
  };
  action?: {
    type: string;
    parameters: Record<string, any>;
    result?: 'success' | 'failure' | 'scheduled';
  };
}
```

---

## Task 3: Database Schema

Create the Postgres tables for manifests, records, and traces.

```sql
-- migrations/001_initial.sql

-- Behavior manifests
CREATE TABLE manifests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_name VARCHAR(255) NOT NULL,
  namespace VARCHAR(255) NOT NULL,
  version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
  manifest JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(entity_name, namespace, version)
);

-- Dynamic records (stores all entity instances)
CREATE TABLE records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_name VARCHAR(255) NOT NULL,
  namespace VARCHAR(255) NOT NULL,
  state VARCHAR(100),
  data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by VARCHAR(255),
  updated_by VARCHAR(255)
);

CREATE INDEX idx_records_entity ON records(entity_name, namespace);
CREATE INDEX idx_records_state ON records(entity_name, state);

-- Execution traces
CREATE TABLE traces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES records(id),
  entity_name VARCHAR(255) NOT NULL,
  event VARCHAR(100) NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW(),
  entries JSONB NOT NULL DEFAULT '[]',
  duration_ms INTEGER
);

CREATE INDEX idx_traces_record ON traces(record_id);
CREATE INDEX idx_traces_entity_time ON traces(entity_name, timestamp DESC);

-- Scheduled actions (for escalation timers, etc.)
CREATE TABLE scheduled_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES records(id),
  capability VARCHAR(100) NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  scheduled_for TIMESTAMP NOT NULL,
  parameters JSONB DEFAULT '{}',
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  executed_at TIMESTAMP
);

CREATE INDEX idx_scheduled_pending ON scheduled_actions(scheduled_for) 
  WHERE status = 'pending';
```

---

## Task 4: First Capability - Auditable

Start with the simplest capability to prove the pattern.

```typescript
// src/capabilities/auditable.ts

import { CapabilityContract } from '../schema/capability';
import { TraceEntry } from '../schema/trace';

export const auditableContract: CapabilityContract = {
  name: 'auditable',
  version: '1.0.0',
  description: 'Tracks all changes to records with full history',
  
  requires: {
    fields: []  // No required fields - works on any entity
  },
  
  provides: {
    fields: [
      { name: 'created_at', type: 'timestamp', managed: true },
      { name: 'created_by', type: 'user_reference', managed: true },
      { name: 'updated_at', type: 'timestamp', managed: true },
      { name: 'updated_by', type: 'user_reference', managed: true },
    ],
    behaviors: ['track_changes'],
    actions: ['get_history']
  }
};

export interface AuditableCapability {
  onRecordCreate(context: ExecutionContext): TraceEntry[];
  onRecordUpdate(context: ExecutionContext, changes: FieldChange[]): TraceEntry[];
  getHistory(recordId: string): Promise<AuditEntry[]>;
}

export function createAuditableCapability(db: Database): AuditableCapability {
  return {
    onRecordCreate(context) {
      // Set managed fields
      context.record.created_at = new Date();
      context.record.created_by = context.user?.id;
      context.record.updated_at = new Date();
      context.record.updated_by = context.user?.id;
      
      return [{
        timestamp: new Date(),
        type: 'action_executed',
        capability: 'auditable',
        detail: 'Record created, audit fields initialized',
        action: {
          type: 'initialize_audit_fields',
          parameters: { user: context.user?.id },
          result: 'success'
        }
      }];
    },
    
    onRecordUpdate(context, changes) {
      context.record.updated_at = new Date();
      context.record.updated_by = context.user?.id;
      
      return [{
        timestamp: new Date(),
        type: 'action_executed',
        capability: 'auditable',
        detail: `Record updated: ${changes.map(c => c.field).join(', ')}`,
        action: {
          type: 'track_update',
          parameters: { 
            user: context.user?.id,
            changes: changes 
          },
          result: 'success'
        }
      }];
    },
    
    async getHistory(recordId) {
      // Query traces for this record
      // Return formatted audit history
    }
  };
}
```

---

## Task 5: Capability Evaluator

The core logic that determines which capabilities are active for a given record state.

```typescript
// src/engine/evaluator.ts

import { EntityManifest, CapabilityBinding, Condition } from '../schema/manifest';
import { TraceEntry } from '../schema/trace';

export interface EvaluationResult {
  activeCapabilities: string[];
  skippedCapabilities: Array<{ name: string; reason: string }>;
  trace: TraceEntry[];
}

export function evaluateCapabilities(
  manifest: EntityManifest,
  recordData: Record<string, any>
): EvaluationResult {
  const trace: TraceEntry[] = [];
  const activeCapabilities: string[] = [];
  const skippedCapabilities: Array<{ name: string; reason: string }> = [];
  
  for (const binding of manifest.capabilities) {
    const entry: TraceEntry = {
      timestamp: new Date(),
      type: 'capability_evaluated',
      capability: binding.capability,
      detail: ''
    };
    
    if (binding.binding === 'always') {
      activeCapabilities.push(binding.capability);
      entry.type = 'capability_activated';
      entry.detail = `${binding.capability} activated (binding: always)`;
    } 
    else if (binding.binding === 'never') {
      skippedCapabilities.push({ 
        name: binding.capability, 
        reason: 'binding is never' 
      });
      entry.type = 'capability_skipped';
      entry.detail = `${binding.capability} skipped (binding: never)`;
    }
    else if (binding.binding === 'conditional' && binding.when) {
      const { result, expression, values } = evaluateCondition(binding.when, recordData);
      
      entry.condition = { expression, values, result };
      
      if (result) {
        activeCapabilities.push(binding.capability);
        entry.type = 'capability_activated';
        entry.detail = `${binding.capability} activated (condition met: ${expression})`;
      } else {
        skippedCapabilities.push({ 
          name: binding.capability, 
          reason: `condition not met: ${expression}` 
        });
        entry.type = 'capability_skipped';
        entry.detail = `${binding.capability} skipped (condition not met: ${expression})`;
      }
    }
    
    trace.push(entry);
  }
  
  return { activeCapabilities, skippedCapabilities, trace };
}

function evaluateCondition(
  condition: Condition, 
  data: Record<string, any>
): { result: boolean; expression: string; values: Record<string, any> } {
  const fieldValue = data[condition.field];
  const expression = `${condition.field} ${condition.operator} ${condition.value ?? condition.values?.join(', ')}`;
  const values = { [condition.field]: fieldValue };
  
  let result = false;
  
  switch (condition.operator) {
    case '==':
      result = fieldValue === condition.value;
      break;
    case '!=':
      result = fieldValue !== condition.value;
      break;
    case '>':
      result = fieldValue > condition.value;
      break;
    case '<':
      result = fieldValue < condition.value;
      break;
    case 'in':
      result = condition.values?.includes(fieldValue) ?? false;
      break;
    case 'is_null':
      result = fieldValue === null || fieldValue === undefined;
      break;
    case 'is_not_null':
      result = fieldValue !== null && fieldValue !== undefined;
      break;
  }
  
  return { result, expression, values };
}
```

---

## First Test Scenario

Once the basics are in place, this test should pass:

```typescript
// tests/scenarios/capability-activation.test.ts

import { describe, it, expect } from 'vitest';
import { evaluateCapabilities } from '../src/engine/evaluator';

describe('Capability Activation', () => {
  const manifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'] }
    ],
    capabilities: [
      { capability: 'auditable', binding: 'always' },
      { capability: 'assignable', binding: 'always' },
      { 
        capability: 'escalation_capable', 
        binding: 'conditional',
        when: { field: 'urgency', operator: '==', value: 'immediate' },
        config: { threshold_minutes: 15 }
      }
    ]
  };

  it('activates always-on capabilities', () => {
    const result = evaluateCapabilities(manifest, { urgency: 'routine' });
    
    expect(result.activeCapabilities).toContain('auditable');
    expect(result.activeCapabilities).toContain('assignable');
  });

  it('skips conditional capability when condition not met', () => {
    const result = evaluateCapabilities(manifest, { urgency: 'routine' });
    
    expect(result.activeCapabilities).not.toContain('escalation_capable');
    expect(result.skippedCapabilities).toContainEqual({
      name: 'escalation_capable',
      reason: expect.stringContaining('condition not met')
    });
  });

  it('activates conditional capability when condition met', () => {
    const result = evaluateCapabilities(manifest, { urgency: 'immediate' });
    
    expect(result.activeCapabilities).toContain('escalation_capable');
  });

  it('generates trace entries for all evaluations', () => {
    const result = evaluateCapabilities(manifest, { urgency: 'immediate' });
    
    expect(result.trace).toHaveLength(3);
    expect(result.trace.find(t => t.capability === 'escalation_capable')).toMatchObject({
      type: 'capability_activated',
      condition: {
        expression: expect.stringContaining('urgency'),
        result: true
      }
    });
  });
});
```

---

## Running the Project

```bash
# Start Postgres (if using Docker)
docker-compose up -d

# Run migrations
npm run db:migrate

# Run tests
npm test

# Start dev server
npm run dev
```

---

## Success Criteria for Phase 1

- [ ] Can load a manifest from YAML file
- [ ] Can store manifest in Postgres
- [ ] Can create a record via API
- [ ] Capabilities evaluate correctly based on conditions
- [ ] Trace captures capability evaluation
- [ ] Can query trace: "why was escalation skipped?"
- [ ] All tests pass

---

## Key Questions to Answer

As you build, document answers in `docs/LEARNINGS.md`:

1. Does the manifest schema feel right for expressing behaviors?
2. Is the capability evaluation logic clear and testable?
3. Does the trace provide enough context for debugging?
4. What's awkward or needs rethinking?

---

## References

The full architecture docs are in this project's `/docs` folder:
- `01-cohesive-vision.md` - Problem, insight, market
- `02-cohesive-architecture.md` - Technical deep dive
- `03-cohesive-prototype-plan.md` - Phased validation approach
- `04-cohesive-prd.md` - Features and requirements
- `05-cohesive-differentiators.md` - Competitive positioning
