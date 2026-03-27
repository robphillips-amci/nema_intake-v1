import type { EntityManifest, CapabilityBinding } from '../schema/manifest.js';
import type { TraceEntry, ConditionEvaluation } from '../schema/trace.js';
import { createTraceEntry } from '../schema/trace.js';
import { evaluateCondition } from './condition-evaluator.js';
import { hasCapability } from '../capabilities/registry.js';
import { buildResolutionMap, type ResolvedConflict } from '../validation/conflict-detector.js';

export interface SkippedCapability {
  name: string;
  reason: string;
  condition?: ConditionEvaluation;
}

export interface AppliedResolution {
  capabilities: [string, string];
  resolution: string;
  behavior: Record<string, unknown>;
}

export interface EvaluationResult {
  activeCapabilities: string[];
  skippedCapabilities: SkippedCapability[];
  trace: TraceEntry[];
  warnings: string[];
  appliedResolutions: AppliedResolution[];
  resolutionMap: Map<string, Record<string, unknown>>;
}

export interface EvaluateCapabilitiesOptions {
  manifest: EntityManifest;
  recordData: Record<string, unknown>;
  validateRegistry?: boolean;
}

// Evaluate which capabilities are active for a given record state
export function evaluateCapabilities(options: EvaluateCapabilitiesOptions): EvaluationResult {
  const { manifest, recordData, validateRegistry = true } = options;

  const trace: TraceEntry[] = [];
  const activeCapabilities: string[] = [];
  const skippedCapabilities: SkippedCapability[] = [];
  const warnings: string[] = [];

  for (const binding of manifest.capabilities) {
    const evaluationResult = evaluateBinding(binding, recordData, validateRegistry);

    trace.push(evaluationResult.traceEntry);

    if (evaluationResult.active) {
      activeCapabilities.push(binding.capability);
    } else {
      skippedCapabilities.push({
        name: binding.capability,
        reason: evaluationResult.reason,
        condition: evaluationResult.condition,
      });
    }

    if (evaluationResult.warning) {
      warnings.push(evaluationResult.warning);
    }
  }

  // Build conflict resolution map for active capabilities
  const resolutionMap = buildResolutionMap(manifest);
  const appliedResolutions: AppliedResolution[] = [];

  // Only include resolutions where both capabilities are active
  for (const [key, behavior] of resolutionMap) {
    const [cap1, cap2] = key.split('+');
    if (activeCapabilities.includes(cap1) && activeCapabilities.includes(cap2)) {
      // Find the original resolution declaration
      const declaration = manifest.conflict_resolutions?.find(
        (r) =>
          (r.capabilities[0] === cap1 && r.capabilities[1] === cap2) ||
          (r.capabilities[0] === cap2 && r.capabilities[1] === cap1)
      );

      if (declaration) {
        appliedResolutions.push({
          capabilities: [cap1, cap2],
          resolution: declaration.resolution,
          behavior,
        });

        // Add trace entry for applied resolution
        trace.push(
          createTraceEntry(
            'condition_checked',
            `Conflict resolution applied: ${cap1} + ${cap2} -> ${declaration.resolution}`,
            {
              metadata: {
                type: 'conflict_resolution',
                capabilities: [cap1, cap2],
                resolution: declaration.resolution,
                behavior,
              },
            }
          )
        );
      }
    }
  }

  return {
    activeCapabilities,
    skippedCapabilities,
    trace,
    warnings,
    appliedResolutions,
    resolutionMap,
  };
}

interface BindingEvaluationResult {
  active: boolean;
  reason: string;
  condition?: ConditionEvaluation;
  traceEntry: TraceEntry;
  warning?: string;
}

function evaluateBinding(
  binding: CapabilityBinding,
  recordData: Record<string, unknown>,
  validateRegistry: boolean
): BindingEvaluationResult {
  const { capability, binding: bindingType } = binding;

  // Check if capability exists in registry
  if (validateRegistry && !hasCapability(capability)) {
    return {
      active: false,
      reason: `capability '${capability}' not registered`,
      warning: `Capability '${capability}' referenced in manifest but not registered`,
      traceEntry: createTraceEntry(
        'capability_skipped',
        `${capability} skipped (not registered in capability registry)`,
        { capability }
      ),
    };
  }

  switch (bindingType) {
    case 'always':
      return {
        active: true,
        reason: 'binding is always',
        traceEntry: createTraceEntry(
          'capability_activated',
          `${capability} activated (binding: always)`,
          { capability }
        ),
      };

    case 'never':
      return {
        active: false,
        reason: 'binding is never',
        traceEntry: createTraceEntry(
          'capability_skipped',
          `${capability} skipped (binding: never)`,
          { capability }
        ),
      };

    case 'conditional':
      return evaluateConditionalBinding(binding, recordData);

    default:
      return {
        active: false,
        reason: `unknown binding type: ${bindingType}`,
        traceEntry: createTraceEntry(
          'capability_skipped',
          `${capability} skipped (unknown binding type: ${bindingType})`,
          { capability }
        ),
      };
  }
}

function evaluateConditionalBinding(
  binding: CapabilityBinding,
  recordData: Record<string, unknown>
): BindingEvaluationResult {
  const { capability } = binding;

  if (!binding.when) {
    // Conditional without condition - treat as always
    return {
      active: true,
      reason: 'conditional binding with no condition (defaulting to active)',
      traceEntry: createTraceEntry(
        'capability_activated',
        `${capability} activated (conditional with no condition)`,
        { capability }
      ),
    };
  }

  const { result, evaluation } = evaluateCondition(binding.when, recordData);

  if (result) {
    return {
      active: true,
      reason: `condition met: ${evaluation.expression}`,
      condition: evaluation,
      traceEntry: createTraceEntry(
        'capability_activated',
        `${capability} activated (condition met: ${evaluation.expression})`,
        { capability, condition: evaluation }
      ),
    };
  } else {
    return {
      active: false,
      reason: `condition not met: ${evaluation.expression}`,
      condition: evaluation,
      traceEntry: createTraceEntry(
        'capability_skipped',
        `${capability} skipped (condition not met: ${evaluation.expression})`,
        { capability, condition: evaluation }
      ),
    };
  }
}

// Helper to check if a specific capability is active
export function isCapabilityActive(
  manifest: EntityManifest,
  recordData: Record<string, unknown>,
  capabilityName: string
): boolean {
  const binding = manifest.capabilities.find((c) => c.capability === capabilityName);

  if (!binding) {
    return false;
  }

  const result = evaluateBinding(binding, recordData, false);
  return result.active;
}

// Get configuration for an active capability
export function getCapabilityConfig(
  manifest: EntityManifest,
  recordData: Record<string, unknown>,
  capabilityName: string
): Record<string, unknown> | null {
  const binding = manifest.capabilities.find((c) => c.capability === capabilityName);

  if (!binding) {
    return null;
  }

  const result = evaluateBinding(binding, recordData, false);

  if (!result.active) {
    return null;
  }

  return binding.config || {};
}
