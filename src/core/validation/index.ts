// Schema validation
export { SchemaValidator } from './SchemaValidator.js';
export type {
  ValidationError,
  ValidationResult,
  ValidationOptions,
  ReferenceResolver,
} from './SchemaValidator.js';

// Conflict detection
export {
  detectConflicts,
  getResolvedBehavior,
  buildResolutionMap,
  hasResolutionBehavior,
} from './conflict-detector.js';

export type {
  UnresolvedConflict,
  ResolvedConflict,
  ConflictDetectionResult,
  CapabilityConflict,
  ConflictResolutionOption,
} from './conflict-detector.js';

// Known conflicts
export {
  KNOWN_CONFLICTS,
  findConflict,
  getResolutionOption,
  getValidResolutions,
} from './conflicts.js';
