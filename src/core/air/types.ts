/**
 * Agent Intermediate Representation (AIR)
 *
 * AIR is the structured format agents use to communicate intent.
 * It's NOT a manifest — it's a higher-level description that can be
 * validated before implementation.
 */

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
  action:
    | 'create_entity'
    | 'modify_entity'
    | 'add_capability'
    | 'remove_capability'
    | 'add_field'
    | 'modify_field';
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
  default?: unknown;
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
  config?: Record<string, unknown>;
  reasoning: string;
}

export interface AIRCondition {
  field: string;
  operator:
    | 'equals'
    | 'not_equals'
    | 'in'
    | 'not_in'
    | 'greater_than'
    | 'less_than';
  value?: unknown;
  values?: unknown[];
}

export interface AIRModification {
  targetEntity: string;
  changes: AIRChange[];
}

export interface AIRChange {
  type:
    | 'add_field'
    | 'modify_field'
    | 'remove_field'
    | 'add_capability'
    | 'remove_capability';
  field?: AIRField;
  capability?: AIRCapabilityBinding;
  reasoning: string;
}

/**
 * A field explicitly mentioned by the user.
 */
export interface ExplicitField {
  name: string;
  type?: string;        // Only if user specified
  values?: string[];    // Only if user specified (e.g., "low, medium, critical")
  constraints?: string[]; // "unique", "required", etc.
}

/**
 * Explicit requirements extracted from user request.
 * These are values the user explicitly stated and MUST be preserved in the output.
 * Used for intent fidelity validation.
 */
export interface ExplicitRequirements {
  entity_name?: string;
  namespace?: string;
  explicit_capabilities: string[];  // ONLY what user explicitly requested
  explicit_fields: ExplicitField[]; // Fields user explicitly mentioned
  ambiguities: string[];            // Things that need clarification
}
