import { z } from 'zod';

// Full schema with all database fields
export const EligibilityDeterminationSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  survivor_id: z.union([z.null(), z.string().uuid()]).optional(),
  program_id: z.string().uuid(),
  intake_application_id: z.union([z.null(), z.string().uuid()]).optional(),
  determination_number: z.string(),
  status: z.enum(['eligible', 'not_eligible', 'conditionally_eligible', 'needs_info', 'pending_review']),
  determination_method: z.enum(['automated', 'manual_override', 'staff_review']),
  categorical_basis: z.string().nullish(),
  income_as_fpl_percent: z.unknown().nullish(),
  rule_results: z.unknown().nullish(),
  eligibility_reasons: z.array(z.string()).nullish(),
  estimated_benefit_amount: z.unknown().nullish(),
  dob_offset_amount: z.unknown().nullish(),
  net_benefit_amount: z.unknown().nullish(),
  determined_at: z.coerce.date(),
  determined_by: z.string().nullish(),
  override_reason: z.string().nullish(),
  expiration_date: z.coerce.date().nullish(),
  next_steps: z.string().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateEligibilityDeterminationSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  survivor_id: z.union([z.null(), z.string().uuid()]).optional(),
  program_id: z.string().uuid(),
  intake_application_id: z.union([z.null(), z.string().uuid()]).optional(),
  determination_number: z.string(),
  status: z.enum(['eligible', 'not_eligible', 'conditionally_eligible', 'needs_info', 'pending_review']),
  determination_method: z.enum(['automated', 'manual_override', 'staff_review']),
  categorical_basis: z.string().nullish(),
  income_as_fpl_percent: z.unknown().nullish(),
  rule_results: z.unknown().nullish(),
  eligibility_reasons: z.array(z.string()).nullish(),
  estimated_benefit_amount: z.unknown().nullish(),
  dob_offset_amount: z.unknown().nullish(),
  net_benefit_amount: z.unknown().nullish(),
  determined_at: z.string().datetime(),
  determined_by: z.string().nullish(),
  override_reason: z.string().nullish(),
  expiration_date: z.string().date().nullish(),
  next_steps: z.string().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateEligibilityDeterminationSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  survivor_id: z.union([z.null(), z.string().uuid()]).optional(),
  program_id: z.string().uuid(),
  intake_application_id: z.union([z.null(), z.string().uuid()]).optional(),
  determination_number: z.string(),
  status: z.enum(['eligible', 'not_eligible', 'conditionally_eligible', 'needs_info', 'pending_review']),
  determination_method: z.enum(['automated', 'manual_override', 'staff_review']),
  categorical_basis: z.string().nullish(),
  income_as_fpl_percent: z.unknown().nullish(),
  rule_results: z.unknown().nullish(),
  eligibility_reasons: z.array(z.string()).nullish(),
  estimated_benefit_amount: z.unknown().nullish(),
  dob_offset_amount: z.unknown().nullish(),
  net_benefit_amount: z.unknown().nullish(),
  determined_at: z.string().datetime(),
  determined_by: z.string().nullish(),
  override_reason: z.string().nullish(),
  expiration_date: z.string().date().nullish(),
  next_steps: z.string().nullish(),
  version: z.number().int().optional()
}).partial();

export type EligibilityDetermination = z.infer<typeof EligibilityDeterminationSchema>;
export type CreateEligibilityDetermination = z.infer<typeof CreateEligibilityDeterminationSchema>;
export type UpdateEligibilityDetermination = z.infer<typeof UpdateEligibilityDeterminationSchema>;
