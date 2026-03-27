import { z } from 'zod';

// Full schema with all database fields
export const VolunteerSchema = z.object({
  volunteer_number: z.string(),
  volunteer_type: z.enum(['foster_grandparent_program', 'scsep', 'head_start_parent', 'general_volunteer']),
  application_date: z.coerce.date(),
  start_date: z.coerce.date().nullish(),
  end_date: z.coerce.date().nullish(),
  status: z.enum(['applied', 'background_check_pending', 'training', 'active', 'inactive_temporary', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated']),
  background_check_status: z.enum(['not_started', 'pending', 'cleared', 'concerns', 'failed']),
  background_check_date: z.coerce.date().nullish(),
  background_check_expiration: z.coerce.date().nullish(),
  skills_interests: z.array(z.string()).nullish(),
  availability: z.unknown().nullish(),
  placements: z.array(z.unknown()).nullish(),
  training_completed: z.array(z.unknown()).nullish(),
  required_training_complete: z.boolean().nullish(),
  hours_summary: z.unknown().nullish(),
  stipend_eligible: z.boolean(),
  stipend_amount_monthly: z.unknown().nullish(),
  hourly_wage: z.unknown().nullish(),
  recognition_awards: z.array(z.unknown()).nullish(),
  exit_reason: z.enum(['program_completed', 'moved_away', 'health_reasons', 'schedule_conflict', 'found_employment', 'personal_reasons', 'deceased', 'policy_violation']).nullish(),
  exit_notes: z.string().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateVolunteerSchema = z.object({
  volunteer_number: z.string(),
  volunteer_type: z.enum(['foster_grandparent_program', 'scsep', 'head_start_parent', 'general_volunteer']),
  application_date: z.string().date(),
  start_date: z.string().date().nullish(),
  end_date: z.string().date().nullish(),
  status: z.enum(['applied', 'background_check_pending', 'training', 'active', 'inactive_temporary', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated']),
  background_check_status: z.enum(['not_started', 'pending', 'cleared', 'concerns', 'failed']),
  background_check_date: z.string().date().nullish(),
  background_check_expiration: z.string().date().nullish(),
  skills_interests: z.array(z.string()).nullish(),
  availability: z.unknown().nullish(),
  placements: z.array(z.unknown()).nullish(),
  training_completed: z.array(z.unknown()).nullish(),
  required_training_complete: z.boolean().nullish(),
  hours_summary: z.unknown().nullish(),
  stipend_eligible: z.boolean(),
  stipend_amount_monthly: z.unknown().nullish(),
  hourly_wage: z.unknown().nullish(),
  recognition_awards: z.array(z.unknown()).nullish(),
  exit_reason: z.enum(['program_completed', 'moved_away', 'health_reasons', 'schedule_conflict', 'found_employment', 'personal_reasons', 'deceased', 'policy_violation']).nullish(),
  exit_notes: z.string().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateVolunteerSchema = z.object({
  volunteer_number: z.string(),
  volunteer_type: z.enum(['foster_grandparent_program', 'scsep', 'head_start_parent', 'general_volunteer']),
  application_date: z.string().date(),
  start_date: z.string().date().nullish(),
  end_date: z.string().date().nullish(),
  status: z.enum(['applied', 'background_check_pending', 'training', 'active', 'inactive_temporary', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated']),
  background_check_status: z.enum(['not_started', 'pending', 'cleared', 'concerns', 'failed']),
  background_check_date: z.string().date().nullish(),
  background_check_expiration: z.string().date().nullish(),
  skills_interests: z.array(z.string()).nullish(),
  availability: z.unknown().nullish(),
  placements: z.array(z.unknown()).nullish(),
  training_completed: z.array(z.unknown()).nullish(),
  required_training_complete: z.boolean().nullish(),
  hours_summary: z.unknown().nullish(),
  stipend_eligible: z.boolean(),
  stipend_amount_monthly: z.unknown().nullish(),
  hourly_wage: z.unknown().nullish(),
  recognition_awards: z.array(z.unknown()).nullish(),
  exit_reason: z.enum(['program_completed', 'moved_away', 'health_reasons', 'schedule_conflict', 'found_employment', 'personal_reasons', 'deceased', 'policy_violation']).nullish(),
  exit_notes: z.string().nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Volunteer = z.infer<typeof VolunteerSchema>;
export type CreateVolunteer = z.infer<typeof CreateVolunteerSchema>;
export type UpdateVolunteer = z.infer<typeof UpdateVolunteerSchema>;
