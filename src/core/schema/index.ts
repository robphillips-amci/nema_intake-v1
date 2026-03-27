// Manifest types and schemas
export {
  FieldType,
  ConditionOperator,
  BindingType,
  ConditionSchema,
  FieldDefinitionSchema,
  CapabilityBindingSchema,
  StateTransitionSchema,
  LifecycleDefinitionSchema,
  ValidationRuleSchema,
  AutomationRuleSchema,
  EntityManifestSchema,
  validateManifest,
} from './manifest.js';

export type {
  Condition,
  FieldDefinition,
  CapabilityBinding,
  StateTransition,
  LifecycleDefinition,
  ValidationRule,
  AutomationRule,
  EntityManifest,
} from './manifest.js';

// Capability types and schemas
export {
  RequiredFieldSchema,
  ProvidedFieldSchema,
  CapabilityInteractionSchema,
  CapabilityContractSchema,
} from './capability.js';

export type {
  RequiredField,
  ProvidedField,
  CapabilityInteraction,
  CapabilityContract,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
  ScheduledAction,
  CapabilityHandler,
} from './capability.js';

// Trace types and schemas
export {
  TraceEntryType,
  ActionResultStatus,
  ConditionEvaluationSchema,
  ActionDetailsSchema,
  TraceEntrySchema,
  ExecutionTraceSchema,
  createTraceEntry,
  createExecutionTrace,
  TraceBuilder,
} from './trace.js';

export type {
  ConditionEvaluation,
  ActionDetails,
  TraceEntry,
  ExecutionTrace,
} from './trace.js';

// Validation types and utilities
export {
  ValidationSeverity,
  createIssue,
  combineResults,
  validateRecordFields,
  validateCapabilityRequirements,
} from './validation.js';

export type {
  ValidationIssue,
  ValidationResult,
  RecordValidationContext,
} from './validation.js';
