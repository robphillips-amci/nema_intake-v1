import { z } from 'zod';

// Full schema with all database fields
export const EligibilityRuleSchema = z.object({
  program_id: z.string().uuid(),
  rule_code: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  applies_to: z.enum(['household', 'individual', 'disaster']),
  field_path: z.string(),
  operator: z.string(),
  value: z.string().nullish(),
  value_min: z.string().nullish(),
  value_max: z.string().nullish(),
  values: z.array(z.string()).nullish(),
  rule_logic: z.string(),
  priority_order: z.number().int(),
  failure_message: z.string(),
  success_message: z.string(),
  is_active: z.boolean(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateEligibilityRuleSchema = z.object({
  program_id: z.string().uuid(),
  rule_code: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  applies_to: z.enum(['household', 'individual', 'disaster']),
  field_path: z.string(),
  operator: z.string(),
  value: z.string().nullish(),
  value_min: z.string().nullish(),
  value_max: z.string().nullish(),
  values: z.array(z.string()).nullish(),
  rule_logic: z.string(),
  priority_order: z.number().int(),
  failure_message: z.string(),
  success_message: z.string(),
  is_active: z.boolean()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateEligibilityRuleSchema = z.object({
  program_id: z.string().uuid(),
  rule_code: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  applies_to: z.enum(['household', 'individual', 'disaster']),
  field_path: z.string(),
  operator: z.string(),
  value: z.string().nullish(),
  value_min: z.string().nullish(),
  value_max: z.string().nullish(),
  values: z.array(z.string()).nullish(),
  rule_logic: z.string(),
  priority_order: z.number().int(),
  failure_message: z.string(),
  success_message: z.string(),
  is_active: z.boolean(),
  version: z.number().int().optional()
}).partial();

export type EligibilityRule = z.infer<typeof EligibilityRuleSchema>;
export type CreateEligibilityRule = z.infer<typeof CreateEligibilityRuleSchema>;
export type UpdateEligibilityRule = z.infer<typeof UpdateEligibilityRuleSchema>;
