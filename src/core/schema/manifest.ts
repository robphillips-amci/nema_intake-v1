import { z } from 'zod';

// Field types supported by the platform
export const FieldType = z.enum([
  'string',
  'text',
  'number',
  'integer',
  'currency',
  'boolean',
  'date',
  'datetime',
  'timestamp',
  'enum',           // Inline values - use for fixed, simple lists
  'choice_list',    // Reference to ChoiceList entity - use for managed, reusable lists
  'reference',
  'user_reference',
  'array',
  'object',
  'json',
]);
export type FieldType = z.infer<typeof FieldType>;

// Condition operators for capability bindings
export const ConditionOperator = z.enum([
  '==',
  '!=',
  '>',
  '<',
  '>=',
  '<=',
  'in',
  'not_in',
  'is_null',
  'is_not_null',
]);
export type ConditionOperator = z.infer<typeof ConditionOperator>;

// Binding types for capabilities
export const BindingType = z.enum(['always', 'conditional', 'never']);
export type BindingType = z.infer<typeof BindingType>;

// Condition schema for conditional capability bindings
export const ConditionSchema = z.object({
  field: z.string(),
  operator: ConditionOperator,
  value: z.any().optional(),
  values: z.array(z.any()).optional(),
});
export type Condition = z.infer<typeof ConditionSchema>;

// Field definition schema
export const FieldDefinitionSchema = z.object({
  name: z.string(),
  type: FieldType,
  description: z.string().optional(),
  required: z.boolean().optional().default(false),
  default: z.any().optional(),
  values: z.array(z.string()).optional(),      // for enum type (inline values)
  choice_list: z.string().optional(),          // for choice_list type (references ChoiceList.name)
  target: z.string().optional(),               // for reference type
  items: z.object({                             // for array type
    type: FieldType,
  }).optional(),
});
export type FieldDefinition = z.infer<typeof FieldDefinitionSchema>;

// Capability binding schema
export const CapabilityBindingSchema = z.object({
  capability: z.string(),
  binding: BindingType,
  when: ConditionSchema.optional(),
  config: z.record(z.string(), z.any()).optional(),
});
export type CapabilityBinding = z.infer<typeof CapabilityBindingSchema>;

// State transition schema
export const StateTransitionSchema = z.object({
  from: z.union([z.string(), z.array(z.string())]),
  to: z.string(),
  requires: z.array(z.string()).optional(),
  on: z.string().optional(),
  auto: z.boolean().optional(),
});
export type StateTransition = z.infer<typeof StateTransitionSchema>;

// Lifecycle definition schema
export const LifecycleDefinitionSchema = z.object({
  states: z.array(z.string()),
  initial: z.string(),
  transitions: z.array(StateTransitionSchema),
});
export type LifecycleDefinition = z.infer<typeof LifecycleDefinitionSchema>;

// Validation rule schema
export const ValidationRuleSchema = z.object({
  name: z.string(),
  condition: ConditionSchema,
  message: z.string(),
  severity: z.enum(['error', 'warning']).optional().default('error'),
});
export type ValidationRule = z.infer<typeof ValidationRuleSchema>;

// Automation rule schema
export const AutomationRuleSchema = z.object({
  name: z.string(),
  trigger: z.object({
    event: z.string(),
    condition: ConditionSchema.optional(),
  }),
  actions: z.array(
    z.object({
      type: z.string(),
      parameters: z.record(z.string(), z.any()).optional(),
    })
  ),
});
export type AutomationRule = z.infer<typeof AutomationRuleSchema>;

// Conflict resolution declaration schema
export const ConflictResolutionSchema = z.object({
  capabilities: z.tuple([z.string(), z.string()]),
  resolution: z.string(),
});
export type ConflictResolution = z.infer<typeof ConflictResolutionSchema>;

// Complete entity manifest schema
export const EntityManifestSchema = z.object({
  entity: z.string(),
  namespace: z.string(),
  version: z.string().optional().default('1.0.0'),
  description: z.string().optional(),

  fields: z.array(FieldDefinitionSchema),
  capabilities: z.array(CapabilityBindingSchema),
  lifecycle: LifecycleDefinitionSchema.optional(),
  validations: z.array(ValidationRuleSchema).optional(),
  automations: z.array(AutomationRuleSchema).optional(),
  conflict_resolutions: z.array(ConflictResolutionSchema).optional(),
});
export type EntityManifest = z.infer<typeof EntityManifestSchema>;

// Helper function to validate a manifest
export function validateManifest(data: unknown): {
  success: boolean;
  data?: EntityManifest;
  errors?: z.ZodError;
} {
  const result = EntityManifestSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}
