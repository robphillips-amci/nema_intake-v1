# Phase 2A: Multi-Capability Composition

## Context

Phase 1 is complete. We have:
- `ResourceRequest` entity defined in manifest
- Three capabilities: `assignable`, `escalation_capable`, `auditable`
- Capability evaluator that activates capabilities based on conditions
- Execution traces that record what happened and why
- Basic API for CRUD operations

## Goals for Phase 2A

1. Add `approval_capable` and `sla_capable` capabilities
2. Add `Jurisdiction` entity (to test entity references)
3. Implement conflict detection between capabilities
4. Prove capabilities compose correctly with explicit resolution rules

---

## Task 1: Add Approval Capability

### 1.1 Define the Capability Contract

Create `src/capabilities/approval.ts`:

```typescript
import { CapabilityContract } from '../schema/capability';

export const approvalCapableContract: CapabilityContract = {
  name: 'approval_capable',
  version: '1.0.0',
  description: 'Requires sign-off before state transitions can proceed',
  
  requires: {
    fields: [
      { name: 'state', type: 'string', description: 'Entity must have a state field' }
    ]
  },
  
  provides: {
    fields: [
      { name: 'approval_state', type: 'enum', values: ['pending', 'approved', 'rejected'], managed: true },
      { name: 'approved_by', type: 'user_reference', managed: true },
      { name: 'approved_at', type: 'timestamp', managed: true },
      { name: 'approval_requested_at', type: 'timestamp', managed: true },
    ],
    behaviors: ['block_transition_until_approved', 'track_approval'],
    actions: ['approve', 'reject', 'request_approval']
  },
  
  interactions: [
    { 
      with: 'escalation_capable', 
      conflict: true,
      description: 'Escalation may fire while approval is pending',
      resolution_required: true
    },
    {
      with: 'sla_capable',
      conflict: true,
      description: 'SLA timer may run while approval is pending',
      resolution_required: true
    }
  ]
};
```

### 1.2 Implement the Capability

```typescript
// src/capabilities/approval.ts (continued)

export interface ApprovalConfig {
  blocks_transitions_to: string[];  // states that require approval to enter
  approver_roles?: string[];        // roles that can approve
  auto_request?: boolean;           // auto-request approval on certain transitions
}

export interface ApprovalCapability {
  onStateTransitionAttempt(
    context: ExecutionContext, 
    fromState: string, 
    toState: string
  ): TransitionResult;
  
  approve(context: ExecutionContext, approver: User): TraceEntry[];
  reject(context: ExecutionContext, approver: User, reason: string): TraceEntry[];
}

export interface TransitionResult {
  allowed: boolean;
  reason?: string;
  trace: TraceEntry[];
}

export function createApprovalCapability(config: ApprovalConfig): ApprovalCapability {
  return {
    onStateTransitionAttempt(context, fromState, toState) {
      const trace: TraceEntry[] = [];
      
      // Check if this transition requires approval
      if (!config.blocks_transitions_to.includes(toState)) {
        trace.push({
          timestamp: new Date(),
          type: 'condition_checked',
          capability: 'approval_capable',
          detail: `Transition to "${toState}" does not require approval`,
          condition: {
            expression: `toState in blocks_transitions_to`,
            values: { toState, blocks_transitions_to: config.blocks_transitions_to },
            result: false
          }
        });
        return { allowed: true, trace };
      }
      
      // Check approval state
      const approvalState = context.record.approval_state;
      
      if (approvalState === 'approved') {
        trace.push({
          timestamp: new Date(),
          type: 'condition_checked',
          capability: 'approval_capable',
          detail: `Transition to "${toState}" allowed - already approved`,
          condition: {
            expression: 'approval_state == approved',
            values: { approval_state: approvalState },
            result: true
          }
        });
        return { allowed: true, trace };
      }
      
      // Block the transition
      trace.push({
        timestamp: new Date(),
        type: 'action_executed',
        capability: 'approval_capable',
        detail: `Transition to "${toState}" blocked - approval required`,
        action: {
          type: 'block_transition',
          parameters: { from: fromState, to: toState, approval_state: approvalState },
          result: 'success'
        }
      });
      
      return { 
        allowed: false, 
        reason: `Approval required for transition to "${toState}"`,
        trace 
      };
    },
    
    approve(context, approver) {
      context.record.approval_state = 'approved';
      context.record.approved_by = approver.id;
      context.record.approved_at = new Date();
      
      return [{
        timestamp: new Date(),
        type: 'action_executed',
        capability: 'approval_capable',
        detail: `Approved by ${approver.name}`,
        action: {
          type: 'approve',
          parameters: { approver: approver.id },
          result: 'success'
        }
      }];
    },
    
    reject(context, approver, reason) {
      context.record.approval_state = 'rejected';
      
      return [{
        timestamp: new Date(),
        type: 'action_executed',
        capability: 'approval_capable',
        detail: `Rejected by ${approver.name}: ${reason}`,
        action: {
          type: 'reject',
          parameters: { approver: approver.id, reason },
          result: 'success'
        }
      }];
    }
  };
}
```

### 1.3 Register in Capability Registry

Update `src/capabilities/registry.ts`:

```typescript
import { approvalCapableContract, createApprovalCapability } from './approval';

// Add to registry
capabilityRegistry.register(approvalCapableContract, createApprovalCapability);
```

---

## Task 2: Add SLA Capability

### 2.1 Define the Contract

Create `src/capabilities/sla.ts`:

```typescript
export const slaCapableContract: CapabilityContract = {
  name: 'sla_capable',
  version: '1.0.0',
  description: 'Tracks time-bound commitments with breach detection',
  
  requires: {
    fields: [
      { name: 'state', type: 'string', description: 'Entity must have state' },
      { name: 'sys_created_at', type: 'timestamp', description: 'Need creation time' }
    ]
  },
  
  provides: {
    fields: [
      { name: 'sla_target', type: 'timestamp', managed: true },
      { name: 'sla_breached', type: 'boolean', managed: true },
      { name: 'sla_breached_at', type: 'timestamp', managed: true },
      { name: 'sla_paused', type: 'boolean', managed: true },
      { name: 'sla_paused_at', type: 'timestamp', managed: true },
      { name: 'sla_elapsed_minutes', type: 'integer', managed: true },
    ],
    behaviors: ['calculate_target', 'check_breach', 'pause_resume'],
    actions: ['pause_sla', 'resume_sla', 'check_sla']
  },
  
  interactions: [
    {
      with: 'approval_capable',
      conflict: true,
      description: 'Should SLA pause while awaiting approval?',
      resolution_required: true
    }
  ]
};
```

### 2.2 Implement the Capability

```typescript
export interface SlaConfig {
  target_minutes: number | Record<string, number>;  // fixed or by field value
  target_field?: string;                            // field to determine target (e.g., 'urgency')
  pause_on_states?: string[];                       // states where SLA pauses
  breach_actions?: string[];                        // what to do on breach
}

export interface SlaCapability {
  onRecordCreate(context: ExecutionContext): TraceEntry[];
  onStateChange(context: ExecutionContext, newState: string): TraceEntry[];
  checkBreach(context: ExecutionContext): TraceEntry[];
  getElapsedMinutes(record: Record<string, any>): number;
}

export function createSlaCapability(config: SlaConfig): SlaCapability {
  return {
    onRecordCreate(context) {
      const targetMinutes = calculateTarget(config, context.record);
      const target = new Date(context.record.sys_created_at.getTime() + targetMinutes * 60 * 1000);
      
      context.record.sla_target = target;
      context.record.sla_breached = false;
      context.record.sla_paused = false;
      context.record.sla_elapsed_minutes = 0;
      
      return [{
        timestamp: new Date(),
        type: 'action_executed',
        capability: 'sla_capable',
        detail: `SLA target set: ${target.toISOString()} (${targetMinutes} minutes)`,
        action: {
          type: 'set_target',
          parameters: { target_minutes: targetMinutes, target: target.toISOString() },
          result: 'success'
        }
      }];
    },
    
    onStateChange(context, newState) {
      const trace: TraceEntry[] = [];
      
      if (config.pause_on_states?.includes(newState)) {
        if (!context.record.sla_paused) {
          context.record.sla_paused = true;
          context.record.sla_paused_at = new Date();
          
          trace.push({
            timestamp: new Date(),
            type: 'action_executed',
            capability: 'sla_capable',
            detail: `SLA paused - entered state "${newState}"`,
            action: {
              type: 'pause',
              parameters: { state: newState },
              result: 'success'
            }
          });
        }
      } else {
        if (context.record.sla_paused) {
          // Resume and adjust target
          const pausedDuration = Date.now() - context.record.sla_paused_at.getTime();
          context.record.sla_target = new Date(context.record.sla_target.getTime() + pausedDuration);
          context.record.sla_paused = false;
          
          trace.push({
            timestamp: new Date(),
            type: 'action_executed',
            capability: 'sla_capable',
            detail: `SLA resumed - target adjusted by ${Math.round(pausedDuration / 60000)} minutes`,
            action: {
              type: 'resume',
              parameters: { paused_minutes: Math.round(pausedDuration / 60000) },
              result: 'success'
            }
          });
        }
      }
      
      return trace;
    },
    
    checkBreach(context) {
      if (context.record.sla_breached || context.record.sla_paused) {
        return [];
      }
      
      const now = new Date();
      if (now > context.record.sla_target) {
        context.record.sla_breached = true;
        context.record.sla_breached_at = now;
        
        return [{
          timestamp: now,
          type: 'action_executed',
          capability: 'sla_capable',
          detail: `SLA BREACHED - target was ${context.record.sla_target.toISOString()}`,
          action: {
            type: 'breach',
            parameters: { target: context.record.sla_target, breached_at: now },
            result: 'success'
          }
        }];
      }
      
      return [];
    },
    
    getElapsedMinutes(record) {
      // Calculate elapsed time excluding paused periods
      // Implementation depends on how we track pause history
    }
  };
}

function calculateTarget(config: SlaConfig, record: Record<string, any>): number {
  if (typeof config.target_minutes === 'number') {
    return config.target_minutes;
  }
  
  if (config.target_field) {
    const fieldValue = record[config.target_field];
    return config.target_minutes[fieldValue] || config.target_minutes['default'] || 60;
  }
  
  return 60; // fallback
}
```

---

## Task 3: Implement Conflict Detection

### 3.1 Add Conflict Types

Create `src/validation/conflicts.ts`:

```typescript
export interface CapabilityConflict {
  capabilities: [string, string];
  description: string;
  resolution_options: ConflictResolution[];
}

export interface ConflictResolution {
  name: string;
  description: string;
  behavior: Record<string, any>;
}

export interface ConflictResolutionDeclaration {
  capabilities: [string, string];
  resolution: string;  // name of chosen resolution
}

// Known conflicts - built from capability contracts
export const KNOWN_CONFLICTS: CapabilityConflict[] = [
  {
    capabilities: ['escalation_capable', 'approval_capable'],
    description: 'Escalation timer may fire while approval is pending',
    resolution_options: [
      {
        name: 'pause_escalation_during_approval',
        description: 'Pause escalation timer while approval is pending',
        behavior: { escalation_pauses_on: ['pending_approval'] }
      },
      {
        name: 'escalate_regardless',
        description: 'Escalation fires even during approval',
        behavior: { ignore_approval_state: true }
      },
      {
        name: 'escalate_approval',
        description: 'Escalation triggers approval reminder, not reassignment',
        behavior: { escalation_action: 'approval_reminder' }
      }
    ]
  },
  {
    capabilities: ['sla_capable', 'approval_capable'],
    description: 'SLA timer may run while approval is pending',
    resolution_options: [
      {
        name: 'pause_sla_during_approval',
        description: 'Pause SLA timer while approval is pending',
        behavior: { sla_pauses_on: ['pending_approval'] }
      },
      {
        name: 'sla_runs_regardless',
        description: 'SLA timer continues during approval',
        behavior: { ignore_approval_state: true }
      }
    ]
  }
];
```

### 3.2 Add Conflict Detector

```typescript
// src/validation/conflict-detector.ts

import { EntityManifest, CapabilityBinding } from '../schema/manifest';
import { KNOWN_CONFLICTS, CapabilityConflict, ConflictResolutionDeclaration } from './conflicts';

export interface ConflictDetectionResult {
  valid: boolean;
  unresolved_conflicts: UnresolvedConflict[];
  resolved_conflicts: ResolvedConflict[];
}

export interface UnresolvedConflict {
  conflict: CapabilityConflict;
  message: string;
}

export interface ResolvedConflict {
  conflict: CapabilityConflict;
  resolution: string;
}

export function detectConflicts(manifest: EntityManifest): ConflictDetectionResult {
  const activeCapabilities = manifest.capabilities
    .filter(c => c.binding !== 'never')
    .map(c => c.capability);
  
  const unresolved: UnresolvedConflict[] = [];
  const resolved: ResolvedConflict[] = [];
  
  for (const conflict of KNOWN_CONFLICTS) {
    const [cap1, cap2] = conflict.capabilities;
    
    // Check if both capabilities are active
    if (activeCapabilities.includes(cap1) && activeCapabilities.includes(cap2)) {
      // Check if resolution is declared
      const resolution = manifest.conflict_resolutions?.find(
        r => r.capabilities.includes(cap1) && r.capabilities.includes(cap2)
      );
      
      if (resolution) {
        // Validate resolution is a valid option
        const validResolution = conflict.resolution_options.find(
          o => o.name === resolution.resolution
        );
        
        if (validResolution) {
          resolved.push({ conflict, resolution: resolution.resolution });
        } else {
          unresolved.push({
            conflict,
            message: `Invalid resolution "${resolution.resolution}". Valid options: ${conflict.resolution_options.map(o => o.name).join(', ')}`
          });
        }
      } else {
        unresolved.push({
          conflict,
          message: `Conflict between ${cap1} and ${cap2} requires resolution. Options: ${conflict.resolution_options.map(o => o.name).join(', ')}`
        });
      }
    }
  }
  
  return {
    valid: unresolved.length === 0,
    unresolved_conflicts: unresolved,
    resolved_conflicts: resolved
  };
}
```

### 3.3 Integrate into Manifest Validation

Update `src/validation/manifest-validator.ts`:

```typescript
import { detectConflicts } from './conflict-detector';

export function validateManifest(manifest: EntityManifest): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  
  // ... existing validation ...
  
  // Conflict detection
  const conflictResult = detectConflicts(manifest);
  
  for (const unresolved of conflictResult.unresolved_conflicts) {
    errors.push({
      type: 'unresolved_conflict',
      message: unresolved.message,
      path: 'conflict_resolutions',
      details: {
        capabilities: unresolved.conflict.capabilities,
        options: unresolved.conflict.resolution_options.map(o => o.name)
      }
    });
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    conflict_analysis: conflictResult
  };
}
```

---

## Task 4: Update Capability Evaluator for Interactions

### 4.1 Add Resolution Context to Evaluator

Update `src/engine/evaluator.ts`:

```typescript
export interface EvaluationContext {
  manifest: EntityManifest;
  record: Record<string, any>;
  resolvedConflicts: Map<string, ConflictResolution>;  // NEW
}

export function evaluateCapabilities(context: EvaluationContext): EvaluationResult {
  // ... existing evaluation ...
  
  // After determining active capabilities, apply conflict resolutions
  const activeWithResolutions = applyConflictResolutions(
    activeCapabilities,
    context.manifest.conflict_resolutions || [],
    context.resolvedConflicts
  );
  
  return {
    activeCapabilities: activeWithResolutions,
    skippedCapabilities,
    trace,
    appliedResolutions: context.resolvedConflicts
  };
}

function applyConflictResolutions(
  active: string[],
  resolutions: ConflictResolutionDeclaration[],
  resolvedMap: Map<string, ConflictResolution>
): string[] {
  // Build resolution behaviors into capability configs
  for (const resolution of resolutions) {
    const conflict = KNOWN_CONFLICTS.find(
      c => c.capabilities.includes(resolution.capabilities[0]) &&
           c.capabilities.includes(resolution.capabilities[1])
    );
    
    if (conflict) {
      const chosen = conflict.resolution_options.find(o => o.name === resolution.resolution);
      if (chosen) {
        const key = resolution.capabilities.sort().join('+');
        resolvedMap.set(key, chosen);
      }
    }
  }
  
  return active;
}
```

### 4.2 Update Executor to Use Resolutions

Update `src/engine/executor.ts`:

```typescript
export function executeCapabilities(
  context: ExecutionContext,
  activeCapabilities: string[],
  appliedResolutions: Map<string, ConflictResolution>
): ExecutionResult {
  // ... existing execution ...
  
  // When executing escalation, check if approval resolution applies
  if (activeCapabilities.includes('escalation_capable') && 
      activeCapabilities.includes('approval_capable')) {
    
    const resolution = appliedResolutions.get('approval_capable+escalation_capable');
    
    if (resolution?.name === 'pause_escalation_during_approval') {
      // Check if approval is pending
      if (context.record.approval_state === 'pending') {
        trace.push({
          timestamp: new Date(),
          type: 'capability_skipped',
          capability: 'escalation_capable',
          detail: 'Escalation paused - approval pending (conflict resolution)',
          condition: {
            expression: 'approval_state == pending',
            values: { approval_state: 'pending', resolution: resolution.name },
            result: true
          }
        });
        // Skip escalation execution
        return;
      }
    }
  }
  
  // Similar for SLA + approval
  // ...
}
```

---

## Task 5: Add Jurisdiction Entity

### 5.1 Create Manifest File

Create `manifests/emergency_management/jurisdiction.yaml`:

```yaml
entity: Jurisdiction
namespace: emergency_management
version: 1.0.0

description: Geographic or administrative boundary for emergency management

fields:
  - name: name
    type: string
    required: true
    max_length: 255
    label: Jurisdiction Name
    
  - name: code
    type: string
    required: true
    max_length: 20
    label: Code
    description: Standard jurisdiction code (e.g., FIPS code)
    
  - name: type
    type: enum
    required: true
    values: [county, city, state, federal, tribal, regional]
    label: Type
    
  - name: parent
    type: reference
    target: Jurisdiction
    required: false
    label: Parent Jurisdiction
    description: For hierarchical relationships (city → county → state)
    
  - name: contact_email
    type: string
    max_length: 255
    
  - name: contact_phone
    type: string
    max_length: 50

capabilities:
  - capability: auditable
    binding: always
    
  - capability: hierarchical
    binding: always
    config:
      parent_field: parent
      
lifecycle:
  states: [active, inactive]
  initial: active
```

### 5.2 Update ResourceRequest to Reference Jurisdiction

Update `manifests/emergency_management/resource_request.yaml`:

```yaml
fields:
  # ... existing fields ...
  
  - name: requesting_jurisdiction
    type: reference
    target: Jurisdiction
    required: true
    label: Requesting Jurisdiction
    
  - name: fulfilling_jurisdiction
    type: reference
    target: Jurisdiction
    required: false
    label: Fulfilling Jurisdiction
```

### 5.3 Add Reference Validation

Update `src/validation/manifest-validator.ts`:

```typescript
async function validateReferences(
  manifest: EntityManifest, 
  registry: EntityRegistry
): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];
  
  for (const field of manifest.fields) {
    if (field.type === 'reference' && field.target) {
      // Check if target entity exists
      const targetExists = await registry.exists(field.target, manifest.namespace);
      
      if (!targetExists) {
        // Check other namespaces
        const targetExistsGlobally = await registry.existsGlobally(field.target);
        
        if (!targetExistsGlobally) {
          errors.push({
            type: 'invalid_reference',
            message: `Reference target "${field.target}" not found`,
            path: `fields.${field.name}.target`
          });
        }
      }
    }
  }
  
  return errors;
}
```

---

## Task 6: Write Tests

### 6.1 Approval Capability Tests

Create `tests/capabilities/approval.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { createApprovalCapability } from '../../src/capabilities/approval';

describe('Approval Capability', () => {
  const config = {
    blocks_transitions_to: ['assigned', 'in_progress'],
    approver_roles: ['manager']
  };
  
  let capability: ApprovalCapability;
  
  beforeEach(() => {
    capability = createApprovalCapability(config);
  });
  
  describe('onStateTransitionAttempt', () => {
    it('allows transition to non-blocked state', () => {
      const context = createTestContext({ state: 'draft', approval_state: null });
      const result = capability.onStateTransitionAttempt(context, 'draft', 'submitted');
      
      expect(result.allowed).toBe(true);
    });
    
    it('blocks transition to blocked state without approval', () => {
      const context = createTestContext({ state: 'submitted', approval_state: 'pending' });
      const result = capability.onStateTransitionAttempt(context, 'submitted', 'assigned');
      
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('Approval required');
    });
    
    it('allows transition to blocked state with approval', () => {
      const context = createTestContext({ state: 'submitted', approval_state: 'approved' });
      const result = capability.onStateTransitionAttempt(context, 'submitted', 'assigned');
      
      expect(result.allowed).toBe(true);
    });
    
    it('generates trace entries', () => {
      const context = createTestContext({ state: 'submitted', approval_state: 'pending' });
      const result = capability.onStateTransitionAttempt(context, 'submitted', 'assigned');
      
      expect(result.trace.length).toBeGreaterThan(0);
      expect(result.trace[0].capability).toBe('approval_capable');
    });
  });
  
  describe('approve', () => {
    it('sets approval state and records approver', () => {
      const context = createTestContext({ approval_state: 'pending' });
      const approver = { id: 'user-1', name: 'Manager' };
      
      capability.approve(context, approver);
      
      expect(context.record.approval_state).toBe('approved');
      expect(context.record.approved_by).toBe('user-1');
      expect(context.record.approved_at).toBeInstanceOf(Date);
    });
  });
});
```

### 6.2 Conflict Detection Tests

Create `tests/validation/conflict-detector.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { detectConflicts } from '../../src/validation/conflict-detector';

describe('Conflict Detection', () => {
  it('detects conflict between escalation and approval', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      capabilities: [
        { capability: 'escalation_capable', binding: 'always' },
        { capability: 'approval_capable', binding: 'always' }
      ]
    };
    
    const result = detectConflicts(manifest);
    
    expect(result.valid).toBe(false);
    expect(result.unresolved_conflicts.length).toBe(1);
    expect(result.unresolved_conflicts[0].conflict.capabilities).toContain('escalation_capable');
    expect(result.unresolved_conflicts[0].conflict.capabilities).toContain('approval_capable');
  });
  
  it('accepts resolved conflict', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      capabilities: [
        { capability: 'escalation_capable', binding: 'always' },
        { capability: 'approval_capable', binding: 'always' }
      ],
      conflict_resolutions: [
        {
          capabilities: ['escalation_capable', 'approval_capable'],
          resolution: 'pause_escalation_during_approval'
        }
      ]
    };
    
    const result = detectConflicts(manifest);
    
    expect(result.valid).toBe(true);
    expect(result.resolved_conflicts.length).toBe(1);
  });
  
  it('rejects invalid resolution name', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      capabilities: [
        { capability: 'escalation_capable', binding: 'always' },
        { capability: 'approval_capable', binding: 'always' }
      ],
      conflict_resolutions: [
        {
          capabilities: ['escalation_capable', 'approval_capable'],
          resolution: 'invalid_resolution_name'
        }
      ]
    };
    
    const result = detectConflicts(manifest);
    
    expect(result.valid).toBe(false);
  });
  
  it('ignores conflicts when capability is conditional and inactive', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      capabilities: [
        { capability: 'escalation_capable', binding: 'always' },
        { capability: 'approval_capable', binding: 'never' }  // inactive
      ]
    };
    
    const result = detectConflicts(manifest);
    
    expect(result.valid).toBe(true);  // no conflict because approval is never active
  });
});
```

### 6.3 Multi-Capability Integration Test

Create `tests/scenarios/multi-capability.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { loadManifest } from '../../src/engine/manifest-loader';
import { evaluateCapabilities } from '../../src/engine/evaluator';
import { executeCapabilities } from '../../src/engine/executor';
import { validateManifest } from '../../src/validation/manifest-validator';

describe('Multi-Capability Composition', () => {
  const manifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    capabilities: [
      { capability: 'auditable', binding: 'always' },
      { capability: 'assignable', binding: 'always' },
      { 
        capability: 'escalation_capable', 
        binding: 'conditional',
        when: { field: 'urgency', operator: '==', value: 'immediate' },
        config: { threshold_minutes: 15 }
      },
      {
        capability: 'approval_capable',
        binding: 'conditional',
        when: { field: 'estimated_cost', operator: '>', value: 50000 },
        config: { blocks_transitions_to: ['assigned'] }
      },
      {
        capability: 'sla_capable',
        binding: 'conditional',
        when: { field: 'urgency', operator: 'in', values: ['immediate', 'urgent'] },
        config: { target_minutes: { immediate: 60, urgent: 240 } }
      }
    ],
    conflict_resolutions: [
      {
        capabilities: ['escalation_capable', 'approval_capable'],
        resolution: 'pause_escalation_during_approval'
      },
      {
        capabilities: ['sla_capable', 'approval_capable'],
        resolution: 'pause_sla_during_approval'
      }
    ]
  };

  it('validates manifest with conflict resolutions', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
  });

  it('activates correct capabilities for high-cost immediate request', () => {
    const record = {
      urgency: 'immediate',
      estimated_cost: 75000
    };
    
    const result = evaluateCapabilities({ manifest, record, resolvedConflicts: new Map() });
    
    expect(result.activeCapabilities).toContain('auditable');
    expect(result.activeCapabilities).toContain('assignable');
    expect(result.activeCapabilities).toContain('escalation_capable');
    expect(result.activeCapabilities).toContain('approval_capable');
    expect(result.activeCapabilities).toContain('sla_capable');
  });

  it('pauses escalation when approval is pending', () => {
    const record = {
      urgency: 'immediate',
      estimated_cost: 75000,
      approval_state: 'pending'
    };
    
    const evalResult = evaluateCapabilities({ manifest, record, resolvedConflicts: new Map() });
    const execResult = executeCapabilities(
      { record, user: null },
      evalResult.activeCapabilities,
      evalResult.appliedResolutions
    );
    
    // Find escalation trace entry
    const escalationTrace = execResult.trace.find(
      t => t.capability === 'escalation_capable'
    );
    
    expect(escalationTrace?.type).toBe('capability_skipped');
    expect(escalationTrace?.detail).toContain('approval pending');
  });

  it('trace explains multi-capability state', () => {
    const record = {
      urgency: 'immediate',
      estimated_cost: 75000,
      approval_state: 'pending'
    };
    
    const evalResult = evaluateCapabilities({ manifest, record, resolvedConflicts: new Map() });
    
    // Trace should show:
    // - 5 capabilities evaluated
    // - 5 activated
    // - 2 conflict resolutions applied
    expect(evalResult.trace.length).toBeGreaterThanOrEqual(5);
  });
});
```

---

## Task 7: Update ResourceRequest Manifest

Update `manifests/emergency_management/resource_request.yaml`:

```yaml
entity: ResourceRequest
namespace: emergency_management
version: 1.1.0

fields:
  - name: title
    type: string
    required: true
    max_length: 255
    
  - name: description
    type: string
    
  - name: urgency
    type: enum
    values: [routine, urgent, immediate]
    default: routine
    required: true
    
  - name: estimated_cost
    type: decimal
    
  - name: requesting_jurisdiction
    type: reference
    target: Jurisdiction
    required: true
    
  - name: resource_type
    type: string
    required: true

capabilities:
  - capability: auditable
    binding: always
    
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
      
  - capability: approval_capable
    binding: conditional
    when:
      field: estimated_cost
      operator: ">"
      value: 50000
    config:
      blocks_transitions_to: [assigned, in_progress]
      approver_roles: [state_coordinator, finance_officer]
      
  - capability: sla_capable
    binding: conditional
    when:
      field: urgency
      operator: in
      values: [immediate, urgent]
    config:
      target_minutes:
        immediate: 60
        urgent: 240
      pause_on_states: [pending_approval, on_hold]

conflict_resolutions:
  - capabilities: [escalation_capable, approval_capable]
    resolution: pause_escalation_during_approval
    
  - capabilities: [sla_capable, approval_capable]
    resolution: pause_sla_during_approval

lifecycle:
  states: [draft, submitted, pending_approval, assigned, in_progress, fulfilled, closed]
  initial: draft
  transitions:
    - from: draft
      to: submitted
      requires: [title, requesting_jurisdiction, resource_type]
    - from: submitted
      to: pending_approval
      when:
        field: estimated_cost
        operator: ">"
        value: 50000
    - from: submitted
      to: assigned
      when:
        field: estimated_cost
        operator: "<="
        value: 50000
    - from: pending_approval
      to: assigned
      requires: approval_complete
    - from: assigned
      to: in_progress
      on: work_started
    - from: in_progress
      to: fulfilled
      requires: [delivery_confirmed]
    - from: fulfilled
      to: closed
      auto_after: 7_days
```

---

## Success Criteria

- [ ] `approval_capable` blocks state transitions correctly
- [ ] `sla_capable` tracks time and detects breaches
- [ ] Conflict between escalation + approval detected at validation
- [ ] Conflict resolution declared in manifest
- [ ] Resolution applied at runtime (escalation pauses during approval)
- [ ] Jurisdiction entity loads and validates
- [ ] Reference from ResourceRequest to Jurisdiction validates
- [ ] All tests pass
- [ ] Traces explain multi-capability interactions

---

## Files to Create/Update

**New files:**
- `src/capabilities/approval.ts`
- `src/capabilities/sla.ts`
- `src/validation/conflicts.ts`
- `src/validation/conflict-detector.ts`
- `manifests/emergency_management/jurisdiction.yaml`
- `tests/capabilities/approval.test.ts`
- `tests/capabilities/sla.test.ts`
- `tests/validation/conflict-detector.test.ts`
- `tests/scenarios/multi-capability.test.ts`

**Updated files:**
- `src/capabilities/registry.ts` (add new capabilities)
- `src/validation/manifest-validator.ts` (add conflict detection)
- `src/engine/evaluator.ts` (add resolution context)
- `src/engine/executor.ts` (apply resolutions)
- `src/schema/manifest.ts` (add conflict_resolutions type)
- `manifests/emergency_management/resource_request.yaml`
