import type { EntityManifest } from '../schema/manifest.js';
import type { ExecutionContext, FieldChange, CapabilityExecutionResult } from '../schema/capability.js';
import type { ExecutionTrace } from '../schema/trace.js';
import { TraceBuilder, createTraceEntry } from '../schema/trace.js';
import { evaluateCapabilities, type AppliedResolution } from './evaluator.js';
import { executeCapabilityHook } from '../capabilities/registry.js';

export type ExecutionEvent = 'create' | 'update' | 'delete' | 'stateChange';

export interface ExecuteOptions {
  manifest: EntityManifest;
  recordId: string;
  recordData: Record<string, unknown>;
  previousData?: Record<string, unknown>;
  event: ExecutionEvent;
  user?: { id: string; roles: string[] };
  fromState?: string;
  toState?: string;
}

export interface ExecuteResult {
  success: boolean;
  modifications: Record<string, unknown>;
  trace: ExecutionTrace;
  errors: string[];
}

// Execute all active capabilities for an event
export function executeCapabilities(options: ExecuteOptions): ExecuteResult {
  const {
    manifest,
    recordId,
    recordData,
    previousData,
    event,
    user,
    fromState,
    toState,
  } = options;

  const traceBuilder = new TraceBuilder(
    recordId,
    manifest.entity,
    manifest.namespace,
    event,
    user?.id
  );

  // Calculate field changes for update events
  const changes: FieldChange[] = [];
  if (event === 'update' && previousData) {
    for (const [key, newValue] of Object.entries(recordData)) {
      const oldValue = previousData[key];
      if (oldValue !== newValue) {
        changes.push({ field: key, oldValue, newValue });
      }
    }
  }

  // Evaluate which capabilities are active
  const evaluation = evaluateCapabilities({
    manifest,
    recordData,
    validateRegistry: true,
  });

  // Add evaluation trace entries
  for (const entry of evaluation.trace) {
    traceBuilder.addEntry(entry);
  }

  // Collect all modifications and errors
  const allModifications: Record<string, unknown> = {};
  const allErrors: string[] = [];
  let overallSuccess = true;

  // Execute each active capability
  for (const capabilityName of evaluation.activeCapabilities) {
    // Check if this capability should be paused due to conflict resolution
    const pauseResult = shouldPauseCapability(
      capabilityName,
      recordData,
      allModifications,
      evaluation.appliedResolutions
    );

    if (pauseResult.paused) {
      // Skip this capability due to conflict resolution
      traceBuilder.addEntry(
        createTraceEntry(
          'capability_skipped',
          `${capabilityName} paused due to conflict resolution: ${pauseResult.reason}`,
          {
            capability: capabilityName,
            metadata: {
              type: 'conflict_resolution_pause',
              reason: pauseResult.reason,
              resolution: pauseResult.resolution,
            },
          }
        )
      );
      continue;
    }

    const context: ExecutionContext = {
      recordId,
      entityName: manifest.entity,
      namespace: manifest.namespace,
      record: { ...recordData, ...allModifications },
      previousRecord: previousData,
      user,
      timestamp: new Date(),
      event,
      config: getCapabilityConfig(manifest, capabilityName),
    };

    const hookType = mapEventToHook(event);
    const { result, traceEntries } = executeCapabilityHook({
      capabilityName,
      context,
      hook: hookType,
      changes: event === 'update' ? changes : undefined,
      fromState,
      toState,
    });

    // Add trace entries from capability execution
    for (const entry of traceEntries) {
      traceBuilder.addEntry(entry);
    }

    if (result.success) {
      // Merge modifications
      if (result.modifications) {
        Object.assign(allModifications, result.modifications);
      }
    } else {
      overallSuccess = false;
      if (result.errors) {
        allErrors.push(...result.errors);
      }
    }
  }

  // Add state change to trace if applicable
  if (event === 'stateChange' && fromState && toState) {
    traceBuilder.stateChanged(fromState, toState);
  }

  // Build summary
  const activeCount = evaluation.activeCapabilities.length;
  const skippedCount = evaluation.skippedCapabilities.length;
  const summary = overallSuccess
    ? `${event}: ${activeCount} capabilities executed, ${skippedCount} skipped`
    : `${event}: failed with ${allErrors.length} errors`;

  return {
    success: overallSuccess,
    modifications: allModifications,
    trace: traceBuilder.build(summary),
    errors: allErrors,
  };
}

function mapEventToHook(event: ExecutionEvent): 'create' | 'update' | 'delete' | 'stateChange' {
  switch (event) {
    case 'create':
      return 'create';
    case 'update':
      return 'update';
    case 'delete':
      return 'delete';
    case 'stateChange':
      return 'stateChange';
  }
}

function getCapabilityConfig(manifest: EntityManifest, capabilityName: string): Record<string, unknown> {
  const binding = manifest.capabilities.find((c) => c.capability === capabilityName);
  return binding?.config || {};
}

interface PauseResult {
  paused: boolean;
  reason?: string;
  resolution?: string;
}

// Check if a capability should be paused due to conflict resolution
function shouldPauseCapability(
  capabilityName: string,
  recordData: Record<string, unknown>,
  modifications: Record<string, unknown>,
  appliedResolutions: AppliedResolution[]
): PauseResult {
  const currentRecord = { ...recordData, ...modifications };

  for (const resolution of appliedResolutions) {
    const [cap1, cap2] = resolution.capabilities;
    const isInvolved = cap1 === capabilityName || cap2 === capabilityName;

    if (!isInvolved) continue;

    const behavior = resolution.behavior;

    // Check escalation pause due to approval
    if (
      capabilityName === 'escalation' &&
      behavior.escalation_pauses_on_approval === true
    ) {
      // Check if approval is pending
      if (currentRecord.approval_state === 'pending') {
        return {
          paused: true,
          reason: 'approval is pending',
          resolution: resolution.resolution,
        };
      }
    }

    // Check SLA pause due to approval
    if (
      capabilityName === 'sla' &&
      behavior.sla_pauses_on_approval === true
    ) {
      // Check if approval is pending
      if (currentRecord.approval_state === 'pending') {
        return {
          paused: true,
          reason: 'approval is pending',
          resolution: resolution.resolution,
        };
      }
    }

    // Check SLA pause due to escalation
    if (
      capabilityName === 'sla' &&
      behavior.sla_pauses_on_escalation === true
    ) {
      // Check if escalation is active
      if (currentRecord.escalation_status === 'escalated') {
        return {
          paused: true,
          reason: 'escalation is active',
          resolution: resolution.resolution,
        };
      }
    }
  }

  return { paused: false };
}

// Helper to apply modifications to record data
export function applyModifications(
  recordData: Record<string, unknown>,
  modifications: Record<string, unknown>
): Record<string, unknown> {
  const result = { ...recordData };

  for (const [key, value] of Object.entries(modifications)) {
    // Skip internal action results
    if (key.startsWith('_')) {
      continue;
    }
    result[key] = value;
  }

  return result;
}

// Validate a state transition
export function validateStateTransition(
  manifest: EntityManifest,
  recordData: Record<string, unknown>,
  fromState: string,
  toState: string
): { valid: boolean; errors: string[] } {
  if (!manifest.lifecycle) {
    return { valid: true, errors: [] };
  }

  const { states, transitions } = manifest.lifecycle;

  // Check if states are valid
  if (!states.includes(fromState)) {
    return { valid: false, errors: [`Invalid from state: ${fromState}`] };
  }
  if (!states.includes(toState)) {
    return { valid: false, errors: [`Invalid to state: ${toState}`] };
  }

  // Find valid transition
  const transition = transitions.find((t) => {
    const fromMatches = Array.isArray(t.from)
      ? t.from.includes(fromState)
      : t.from === fromState;
    return fromMatches && t.to === toState;
  });

  if (!transition) {
    return {
      valid: false,
      errors: [`No transition defined from '${fromState}' to '${toState}'`],
    };
  }

  // Check required fields
  const errors: string[] = [];
  if (transition.requires) {
    for (const field of transition.requires) {
      const value = recordData[field];
      if (value === undefined || value === null || value === '') {
        errors.push(`Required field '${field}' is missing for transition to '${toState}'`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
