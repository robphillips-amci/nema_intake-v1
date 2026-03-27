import type { EntityManifest, ConflictResolution } from '../schema/manifest.js';
import {
  KNOWN_CONFLICTS,
  findConflict,
  getResolutionOption,
  getValidResolutions,
  type CapabilityConflict,
  type ConflictResolutionOption,
} from './conflicts.js';

export interface UnresolvedConflict {
  conflict: CapabilityConflict;
  message: string;
}

export interface ResolvedConflict {
  conflict: CapabilityConflict;
  resolution: string;
  behavior: Record<string, unknown>;
}

export interface ConflictDetectionResult {
  valid: boolean;
  unresolved_conflicts: UnresolvedConflict[];
  resolved_conflicts: ResolvedConflict[];
  warnings: string[];
}

/**
 * Detect capability conflicts in a manifest and verify resolutions
 */
export function detectConflicts(manifest: EntityManifest): ConflictDetectionResult {
  const unresolved: UnresolvedConflict[] = [];
  const resolved: ResolvedConflict[] = [];
  const warnings: string[] = [];

  // Get list of potentially active capabilities (not 'never' binding)
  const activeCapabilities = manifest.capabilities
    .filter((c) => c.binding !== 'never')
    .map((c) => c.capability);

  // Check all pairs of active capabilities for known conflicts
  for (let i = 0; i < activeCapabilities.length; i++) {
    for (let j = i + 1; j < activeCapabilities.length; j++) {
      const cap1 = activeCapabilities[i];
      const cap2 = activeCapabilities[j];

      const conflict = findConflict(cap1, cap2);

      if (conflict) {
        // Check if a resolution is declared
        const declaredResolution = findDeclaredResolution(
          manifest.conflict_resolutions || [],
          cap1,
          cap2
        );

        if (declaredResolution) {
          // Validate the resolution is a valid option
          const resolutionOption = getResolutionOption(conflict, declaredResolution.resolution);

          if (resolutionOption) {
            resolved.push({
              conflict,
              resolution: declaredResolution.resolution,
              behavior: resolutionOption.behavior,
            });
          } else {
            // Invalid resolution name
            const validOptions = getValidResolutions(conflict);
            unresolved.push({
              conflict,
              message: `Invalid resolution "${declaredResolution.resolution}" for conflict between ${cap1} and ${cap2}. Valid options: ${validOptions.join(', ')}`,
            });
          }
        } else {
          // No resolution declared
          const validOptions = getValidResolutions(conflict);
          unresolved.push({
            conflict,
            message: `Conflict between ${cap1} and ${cap2} requires resolution: ${conflict.description}. Options: ${validOptions.join(', ')}`,
          });
        }
      }
    }
  }

  // Check for resolutions declared for capabilities that aren't active
  for (const resolution of manifest.conflict_resolutions || []) {
    const [cap1, cap2] = resolution.capabilities;
    const cap1Active = activeCapabilities.includes(cap1);
    const cap2Active = activeCapabilities.includes(cap2);

    if (!cap1Active || !cap2Active) {
      warnings.push(
        `Resolution declared for [${cap1}, ${cap2}] but ${
          !cap1Active && !cap2Active
            ? 'neither capability is active'
            : `${!cap1Active ? cap1 : cap2} is not active`
        }`
      );
    }
  }

  return {
    valid: unresolved.length === 0,
    unresolved_conflicts: unresolved,
    resolved_conflicts: resolved,
    warnings,
  };
}

/**
 * Find a declared resolution for two capabilities
 */
function findDeclaredResolution(
  resolutions: ConflictResolution[],
  cap1: string,
  cap2: string
): ConflictResolution | undefined {
  return resolutions.find(
    (r) =>
      (r.capabilities[0] === cap1 && r.capabilities[1] === cap2) ||
      (r.capabilities[0] === cap2 && r.capabilities[1] === cap1)
  );
}

/**
 * Get the resolved behavior for a pair of capabilities
 */
export function getResolvedBehavior(
  manifest: EntityManifest,
  cap1: string,
  cap2: string
): Record<string, unknown> | null {
  const conflict = findConflict(cap1, cap2);
  if (!conflict) return null;

  const declaredResolution = findDeclaredResolution(
    manifest.conflict_resolutions || [],
    cap1,
    cap2
  );

  if (!declaredResolution) return null;

  const resolutionOption = getResolutionOption(conflict, declaredResolution.resolution);
  return resolutionOption?.behavior || null;
}

/**
 * Build a map of all resolved behaviors for a manifest
 */
export function buildResolutionMap(
  manifest: EntityManifest
): Map<string, Record<string, unknown>> {
  const map = new Map<string, Record<string, unknown>>();
  const result = detectConflicts(manifest);

  for (const resolved of result.resolved_conflicts) {
    // Use sorted capability names as key for consistent lookup
    const key = resolved.conflict.capabilities.slice().sort().join('+');
    map.set(key, resolved.behavior);
  }

  return map;
}

/**
 * Check if a specific resolution behavior is active
 */
export function hasResolutionBehavior(
  manifest: EntityManifest,
  cap1: string,
  cap2: string,
  behaviorKey: string
): boolean {
  const behavior = getResolvedBehavior(manifest, cap1, cap2);
  if (!behavior) return false;
  return behaviorKey in behavior && Boolean(behavior[behaviorKey]);
}

// Export types from conflicts.ts
export type { CapabilityConflict, ConflictResolutionOption };
