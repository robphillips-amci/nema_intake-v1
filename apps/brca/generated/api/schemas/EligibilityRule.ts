import { z } from 'zod';

// Full schema with all database fields
export const EligibilityRuleSchema = z.object({
  rule_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_id: z.string().uuid(),
  rule_type: z.enum(['income_fpl_percent', 'income_absolute', 'age_range', 'age_minimum', 'age_maximum', 'household_size', 'county', 'relationship', 'role', 'boolean_flag', 'categorical', 'homeowner_status', 'custom']),
  applies_to: z.enum(['household', 'person']),
  field_path: z.string(),
  operator: z.enum(['equals', 'not_equals', 'greater_than', 'greater_than_or_equal', 'less_than', 'less_than_or_equal', 'between', 'in', 'not_in', 'is_true', 'is_false', 'fpl_percent_lte']),
  value: z.string().nullish(),
  value_min: z.string().nullish(),
  value_max: z.string().nullish(),
  values: z.array(z.string()).nullish(),
  rule_logic: z.string(),
  failure_message: z.string(),
  success_message: z.string(),
  priority_order: z.number().int(),
  is_active: z.boolean(),
  effective_date: z.coerce.date().nullish(),
  expiration_date: z.coerce.date().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateEligibilityRuleSchema = z.object({
  rule_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_id: z.string().uuid(),
  rule_type: z.enum(['income_fpl_percent', 'income_absolute', 'age_range', 'age_minimum', 'age_maximum', 'household_size', 'county', 'relationship', 'role', 'boolean_flag', 'categorical', 'homeowner_status', 'custom']),
  applies_to: z.enum(['household', 'person']),
  field_path: z.string(),
  operator: z.enum(['equals', 'not_equals', 'greater_than', 'greater_than_or_equal', 'less_than', 'less_than_or_equal', 'between', 'in', 'not_in', 'is_true', 'is_false', 'fpl_percent_lte']),
  value: z.string().nullish(),
  value_min: z.string().nullish(),
  value_max: z.string().nullish(),
  values: z.array(z.string()).nullish(),
  rule_logic: z.string(),
  failure_message: z.string(),
  success_message: z.string(),
  priority_order: z.number().int(),
  is_active: z.boolean(),
  effective_date: z.string().date().nullish(),
  expiration_date: z.string().date().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateEligibilityRuleSchema = z.object({
  rule_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_id: z.string().uuid(),
  rule_type: z.enum(['income_fpl_percent', 'income_absolute', 'age_range', 'age_minimum', 'age_maximum', 'household_size', 'county', 'relationship', 'role', 'boolean_flag', 'categorical', 'homeowner_status', 'custom']),
  applies_to: z.enum(['household', 'person']),
  field_path: z.string(),
  operator: z.enum(['equals', 'not_equals', 'greater_than', 'greater_than_or_equal', 'less_than', 'less_than_or_equal', 'between', 'in', 'not_in', 'is_true', 'is_false', 'fpl_percent_lte']),
  value: z.string().nullish(),
  value_min: z.string().nullish(),
  value_max: z.string().nullish(),
  values: z.array(z.string()).nullish(),
  rule_logic: z.string(),
  failure_message: z.string(),
  success_message: z.string(),
  priority_order: z.number().int(),
  is_active: z.boolean(),
  effective_date: z.string().date().nullish(),
  expiration_date: z.string().date().nullish(),
  version: z.number().int().optional()
}).partial();

export type EligibilityRule = z.infer<typeof EligibilityRuleSchema>;
export type CreateEligibilityRule = z.infer<typeof CreateEligibilityRuleSchema>;
export type UpdateEligibilityRule = z.infer<typeof UpdateEligibilityRuleSchema>;
