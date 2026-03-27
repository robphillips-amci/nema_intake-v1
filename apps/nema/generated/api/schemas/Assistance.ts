import { z } from 'zod';

// Full schema with all database fields
export const AssistanceSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  program_id: z.string().uuid(),
  eligibility_determination_id: z.union([z.null(), z.string().uuid()]).optional(),
  assistance_number: z.string(),
  external_reference: z.string().nullish(),
  status: z.enum(['referred', 'applied', 'approved', 'pending', 'denied', 'partially_received', 'fully_received', 'returned']),
  assistance_type: z.enum(['housing_repair', 'housing_replacement', 'rental_assistance', 'personal_property', 'transportation', 'medical_dental', 'funeral', 'childcare', 'other_needs', 'loan', 'grant', 'services']),
  amount_approved: z.unknown().nullish(),
  amount_received: z.unknown().nullish(),
  approval_date: z.coerce.date().nullish(),
  received_date: z.coerce.date().nullish(),
  denial_reason: z.string().nullish(),
  dob_category: z.enum(['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt']),
  dob_purpose: z.enum(['housing', 'personal_property', 'other_needs']),
  is_loan: z.boolean(),
  loan_terms: z.unknown().nullish(),
  notes: z.string().nullish(),
  source: z.enum(['self_reported', 'system_generated', 'staff_entered', 'api_import']),
  verified: z.boolean().nullish(),
  verified_by: z.string().nullish(),
  verified_date: z.coerce.date().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateAssistanceSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  program_id: z.string().uuid(),
  eligibility_determination_id: z.union([z.null(), z.string().uuid()]).optional(),
  assistance_number: z.string(),
  external_reference: z.string().nullish(),
  status: z.enum(['referred', 'applied', 'approved', 'pending', 'denied', 'partially_received', 'fully_received', 'returned']),
  assistance_type: z.enum(['housing_repair', 'housing_replacement', 'rental_assistance', 'personal_property', 'transportation', 'medical_dental', 'funeral', 'childcare', 'other_needs', 'loan', 'grant', 'services']),
  amount_approved: z.unknown().nullish(),
  amount_received: z.unknown().nullish(),
  approval_date: z.string().date().nullish(),
  received_date: z.string().date().nullish(),
  denial_reason: z.string().nullish(),
  dob_category: z.enum(['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt']),
  dob_purpose: z.enum(['housing', 'personal_property', 'other_needs']),
  is_loan: z.boolean(),
  loan_terms: z.unknown().nullish(),
  notes: z.string().nullish(),
  source: z.enum(['self_reported', 'system_generated', 'staff_entered', 'api_import']),
  verified: z.boolean().nullish(),
  verified_by: z.string().nullish(),
  verified_date: z.string().date().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateAssistanceSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  program_id: z.string().uuid(),
  eligibility_determination_id: z.union([z.null(), z.string().uuid()]).optional(),
  assistance_number: z.string(),
  external_reference: z.string().nullish(),
  status: z.enum(['referred', 'applied', 'approved', 'pending', 'denied', 'partially_received', 'fully_received', 'returned']),
  assistance_type: z.enum(['housing_repair', 'housing_replacement', 'rental_assistance', 'personal_property', 'transportation', 'medical_dental', 'funeral', 'childcare', 'other_needs', 'loan', 'grant', 'services']),
  amount_approved: z.unknown().nullish(),
  amount_received: z.unknown().nullish(),
  approval_date: z.string().date().nullish(),
  received_date: z.string().date().nullish(),
  denial_reason: z.string().nullish(),
  dob_category: z.enum(['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt']),
  dob_purpose: z.enum(['housing', 'personal_property', 'other_needs']),
  is_loan: z.boolean(),
  loan_terms: z.unknown().nullish(),
  notes: z.string().nullish(),
  source: z.enum(['self_reported', 'system_generated', 'staff_entered', 'api_import']),
  verified: z.boolean().nullish(),
  verified_by: z.string().nullish(),
  verified_date: z.string().date().nullish(),
  version: z.number().int().optional()
}).partial();

export type Assistance = z.infer<typeof AssistanceSchema>;
export type CreateAssistance = z.infer<typeof CreateAssistanceSchema>;
export type UpdateAssistance = z.infer<typeof UpdateAssistanceSchema>;
