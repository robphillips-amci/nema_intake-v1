// Condition evaluation
export {
  evaluateCondition,
  evaluateConditions,
} from './condition-evaluator.js';

export type { ConditionEvaluationResult } from './condition-evaluator.js';

// Capability evaluation
export {
  evaluateCapabilities,
  isCapabilityActive,
  getCapabilityConfig,
} from './evaluator.js';

export type {
  EvaluationResult,
  SkippedCapability,
  EvaluateCapabilitiesOptions,
} from './evaluator.js';

// Manifest loading
export {
  loadManifestFromFile,
  loadManifestFromYaml,
  loadManifestFromObject,
  loadManifestsFromDirectory,
  validateManifestObject,
  getManifestKey,
} from './manifest-loader.js';

export type { LoadManifestResult } from './manifest-loader.js';

// Execution
export {
  executeCapabilities,
  applyModifications,
  validateStateTransition,
} from './executor.js';

export type {
  ExecutionEvent,
  ExecuteOptions,
  ExecuteResult,
} from './executor.js';
