import { z } from 'zod';

// Full schema with all database fields
export const EligibilityDeterminationSchema = z.object({
  determination_number: z.string(),
  household_id: z.string().uuid(),
  person_id: z.union([z.null(), z.string().uuid()]).optional(),
  program_id: z.string().uuid(),
  application_id: z.union([z.null(), z.string().uuid()]).optional(),
  determination_date: z.coerce.date(),
  status: z.enum(['eligible', 'not_eligible', 'conditionally_eligible', 'pending_verification', 'pending_documents', 'expired']),
  determination_method: z.enum(['automated', 'manual_override', 'categorical']),
  determined_by: z.union([z.null(), z.string().uuid()]).optional(),
  rule_results: z.unknown(),
  rules_passed: z.number().int(),
  rules_failed: z.number().int(),
  rules_total: z.number().int(),
  eligibility_reasons: z.array(z.string()),
  categorical_basis: z.enum(['snap_recipient', 'tanf_recipient', 'ssi_recipient', 'homeless', 'foster_child', 'veteran']).nullish(),
  income_data_snapshot: z.unknown().nullish(),
  household_data_snapshot: z.unknown().nullish(),
  person_data_snapshot: z.unknown().nullish(),
  fpl_used: z.unknown().nullish(),
  income_as_fpl_percent: z.unknown().nullish(),
  effective_date: z.coerce.date(),
  expiration_date: z.coerce.date().nullish(),
  override_reason: z.string().nullish(),
  notes: z.string().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateEligibilityDeterminationSchema = z.object({
  determination_number: z.string(),
  household_id: z.string().uuid(),
  person_id: z.union([z.null(), z.string().uuid()]).optional(),
  program_id: z.string().uuid(),
  application_id: z.union([z.null(), z.string().uuid()]).optional(),
  determination_date: z.string().datetime(),
  status: z.enum(['eligible', 'not_eligible', 'conditionally_eligible', 'pending_verification', 'pending_documents', 'expired']),
  determination_method: z.enum(['automated', 'manual_override', 'categorical']),
  determined_by: z.union([z.null(), z.string().uuid()]).optional(),
  rule_results: z.unknown(),
  rules_passed: z.number().int(),
  rules_failed: z.number().int(),
  rules_total: z.number().int(),
  eligibility_reasons: z.array(z.string()),
  categorical_basis: z.enum(['snap_recipient', 'tanf_recipient', 'ssi_recipient', 'homeless', 'foster_child', 'veteran']).nullish(),
  income_data_snapshot: z.unknown().nullish(),
  household_data_snapshot: z.unknown().nullish(),
  person_data_snapshot: z.unknown().nullish(),
  fpl_used: z.unknown().nullish(),
  income_as_fpl_percent: z.unknown().nullish(),
  effective_date: z.string().date(),
  expiration_date: z.string().date().nullish(),
  override_reason: z.string().nullish(),
  notes: z.string().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateEligibilityDeterminationSchema = z.object({
  determination_number: z.string(),
  household_id: z.string().uuid(),
  person_id: z.union([z.null(), z.string().uuid()]).optional(),
  program_id: z.string().uuid(),
  application_id: z.union([z.null(), z.string().uuid()]).optional(),
  determination_date: z.string().datetime(),
  status: z.enum(['eligible', 'not_eligible', 'conditionally_eligible', 'pending_verification', 'pending_documents', 'expired']),
  determination_method: z.enum(['automated', 'manual_override', 'categorical']),
  determined_by: z.union([z.null(), z.string().uuid()]).optional(),
  rule_results: z.unknown(),
  rules_passed: z.number().int(),
  rules_failed: z.number().int(),
  rules_total: z.number().int(),
  eligibility_reasons: z.array(z.string()),
  categorical_basis: z.enum(['snap_recipient', 'tanf_recipient', 'ssi_recipient', 'homeless', 'foster_child', 'veteran']).nullish(),
  income_data_snapshot: z.unknown().nullish(),
  household_data_snapshot: z.unknown().nullish(),
  person_data_snapshot: z.unknown().nullish(),
  fpl_used: z.unknown().nullish(),
  income_as_fpl_percent: z.unknown().nullish(),
  effective_date: z.string().date(),
  expiration_date: z.string().date().nullish(),
  override_reason: z.string().nullish(),
  notes: z.string().nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type EligibilityDetermination = z.infer<typeof EligibilityDeterminationSchema>;
export type CreateEligibilityDetermination = z.infer<typeof CreateEligibilityDeterminationSchema>;
export type UpdateEligibilityDetermination = z.infer<typeof UpdateEligibilityDeterminationSchema>;
