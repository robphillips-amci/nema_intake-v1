import { z } from 'zod';

// Full schema with all database fields
export const FamilyCaseSchema = z.object({
  case_number: z.string(),
  case_type: z.enum(['comprehensive_case_management', 'emergency_assistance', 'employment_services', 'education_support', 'housing_counseling', 'crisis_intervention']),
  open_date: z.coerce.date(),
  close_date: z.coerce.date().nullish(),
  status: z.enum(['intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive']),
  presenting_needs: z.array(z.unknown()).nullish(),
  initial_assessment_date: z.coerce.date().nullish(),
  initial_assessment_notes: z.string().nullish(),
  family_strengths: z.string().nullish(),
  barriers: z.array(z.string()).nullish(),
  goals: z.array(z.unknown()).nullish(),
  baseline_snapshot: z.unknown().nullish(),
  outcomes_achieved: z.array(z.unknown()).nullish(),
  last_contact_date: z.coerce.date().nullish(),
  contact_frequency: z.enum(['weekly', 'bi_weekly', 'monthly', 'quarterly', 'as_needed']).nullish(),
  next_scheduled_contact: z.coerce.date().nullish(),
  closure_reason: z.enum(['goals_achieved', 'moved_out_of_area', 'no_longer_eligible', 'client_unresponsive', 'client_declined_services', 'referred_to_other_agency']).nullish(),
  closure_notes: z.string().nullish(),
  follow_up_date: z.coerce.date().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateFamilyCaseSchema = z.object({
  case_number: z.string(),
  case_type: z.enum(['comprehensive_case_management', 'emergency_assistance', 'employment_services', 'education_support', 'housing_counseling', 'crisis_intervention']),
  open_date: z.string().date(),
  close_date: z.string().date().nullish(),
  status: z.enum(['intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive']),
  presenting_needs: z.array(z.unknown()).nullish(),
  initial_assessment_date: z.string().date().nullish(),
  initial_assessment_notes: z.string().nullish(),
  family_strengths: z.string().nullish(),
  barriers: z.array(z.string()).nullish(),
  goals: z.array(z.unknown()).nullish(),
  baseline_snapshot: z.unknown().nullish(),
  outcomes_achieved: z.array(z.unknown()).nullish(),
  last_contact_date: z.string().date().nullish(),
  contact_frequency: z.enum(['weekly', 'bi_weekly', 'monthly', 'quarterly', 'as_needed']).nullish(),
  next_scheduled_contact: z.string().date().nullish(),
  closure_reason: z.enum(['goals_achieved', 'moved_out_of_area', 'no_longer_eligible', 'client_unresponsive', 'client_declined_services', 'referred_to_other_agency']).nullish(),
  closure_notes: z.string().nullish(),
  follow_up_date: z.string().date().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateFamilyCaseSchema = z.object({
  case_number: z.string(),
  case_type: z.enum(['comprehensive_case_management', 'emergency_assistance', 'employment_services', 'education_support', 'housing_counseling', 'crisis_intervention']),
  open_date: z.string().date(),
  close_date: z.string().date().nullish(),
  status: z.enum(['intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive']),
  presenting_needs: z.array(z.unknown()).nullish(),
  initial_assessment_date: z.string().date().nullish(),
  initial_assessment_notes: z.string().nullish(),
  family_strengths: z.string().nullish(),
  barriers: z.array(z.string()).nullish(),
  goals: z.array(z.unknown()).nullish(),
  baseline_snapshot: z.unknown().nullish(),
  outcomes_achieved: z.array(z.unknown()).nullish(),
  last_contact_date: z.string().date().nullish(),
  contact_frequency: z.enum(['weekly', 'bi_weekly', 'monthly', 'quarterly', 'as_needed']).nullish(),
  next_scheduled_contact: z.string().date().nullish(),
  closure_reason: z.enum(['goals_achieved', 'moved_out_of_area', 'no_longer_eligible', 'client_unresponsive', 'client_declined_services', 'referred_to_other_agency']).nullish(),
  closure_notes: z.string().nullish(),
  follow_up_date: z.string().date().nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type FamilyCase = z.infer<typeof FamilyCaseSchema>;
export type CreateFamilyCase = z.infer<typeof CreateFamilyCaseSchema>;
export type UpdateFamilyCase = z.infer<typeof UpdateFamilyCaseSchema>;
