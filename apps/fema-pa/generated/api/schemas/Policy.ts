import { z } from 'zod';

// Full schema with all database fields
export const PolicySchema = z.object({
  policy_type: z.enum(['pay', 'procurement', 'travel', 'mutual_aid']),
  policy_name: z.string(),
  effective_date: z.coerce.date(),
  policy_document: z.string(),
  overtime_trigger_daily: z.unknown().nullish(),
  overtime_trigger_weekly: z.unknown().nullish(),
  hazard_pay_criteria: z.string().nullish(),
  callback_pay_criteria: z.string().nullish(),
  micropurchase_threshold: z.unknown().nullish(),
  simplified_acquisition_threshold: z.unknown().nullish(),
  has_contingency_clause: z.boolean().nullish(),
  uniformly_applied: z.boolean().nullish(),
  ai_validation_results: z.unknown().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreatePolicySchema = z.object({
  policy_type: z.enum(['pay', 'procurement', 'travel', 'mutual_aid']),
  policy_name: z.string(),
  effective_date: z.string().date(),
  policy_document: z.string(),
  overtime_trigger_daily: z.unknown().nullish(),
  overtime_trigger_weekly: z.unknown().nullish(),
  hazard_pay_criteria: z.string().nullish(),
  callback_pay_criteria: z.string().nullish(),
  micropurchase_threshold: z.unknown().nullish(),
  simplified_acquisition_threshold: z.unknown().nullish(),
  has_contingency_clause: z.boolean().nullish(),
  uniformly_applied: z.boolean().nullish(),
  ai_validation_results: z.unknown().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdatePolicySchema = z.object({
  policy_type: z.enum(['pay', 'procurement', 'travel', 'mutual_aid']),
  policy_name: z.string(),
  effective_date: z.string().date(),
  policy_document: z.string(),
  overtime_trigger_daily: z.unknown().nullish(),
  overtime_trigger_weekly: z.unknown().nullish(),
  hazard_pay_criteria: z.string().nullish(),
  callback_pay_criteria: z.string().nullish(),
  micropurchase_threshold: z.unknown().nullish(),
  simplified_acquisition_threshold: z.unknown().nullish(),
  has_contingency_clause: z.boolean().nullish(),
  uniformly_applied: z.boolean().nullish(),
  ai_validation_results: z.unknown().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Policy = z.infer<typeof PolicySchema>;
export type CreatePolicy = z.infer<typeof CreatePolicySchema>;
export type UpdatePolicy = z.infer<typeof UpdatePolicySchema>;
