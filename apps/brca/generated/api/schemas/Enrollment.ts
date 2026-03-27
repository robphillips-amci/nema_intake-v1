import { z } from 'zod';

// Full schema with all database fields
export const EnrollmentSchema = z.object({
  enrollment_number: z.string(),
  program_type: z.enum(['head_start', 'early_head_start', 'nc_pre_k', 'daycare', 'csbg_case_management', 'energy_assistance', 'weatherization', 'senior_meals_home_delivered', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_foster_grandparent', 'volunteer_scsep']),
  program_year: z.string(),
  funding_source: z.enum(['federal_head_start', 'nc_pre_k', 'csbg', 'liheap', 'weatherization_doe', 'weatherization_liheap', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay']),
  start_date: z.coerce.date(),
  end_date: z.coerce.date().nullish(),
  planned_end_date: z.coerce.date().nullish(),
  status: z.enum(['waitlisted', 'enrolled', 'active', 'inactive', 'completed', 'withdrawn', 'terminated']),
  waitlist_date: z.coerce.date().nullish(),
  waitlist_rank: z.number().int().nullish(),
  enrollment_reason: z.string().nullish(),
  exit_reason: z.enum(['program_completed', 'moved_out_of_area', 'family_request', 'enrolled_in_school', 'over_income', 'attendance_issues', 'behavior_issues', 'deceased', 'other']).nullish(),
  exit_reason_detail: z.string().nullish(),
  milestones: z.array(z.unknown()).nullish(),
  recertification_due_date: z.coerce.date().nullish(),
  recertification_status: z.enum(['current', 'due_soon', 'overdue', 'in_progress']).nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateEnrollmentSchema = z.object({
  enrollment_number: z.string(),
  program_type: z.enum(['head_start', 'early_head_start', 'nc_pre_k', 'daycare', 'csbg_case_management', 'energy_assistance', 'weatherization', 'senior_meals_home_delivered', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_foster_grandparent', 'volunteer_scsep']),
  program_year: z.string(),
  funding_source: z.enum(['federal_head_start', 'nc_pre_k', 'csbg', 'liheap', 'weatherization_doe', 'weatherization_liheap', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay']),
  start_date: z.string().date(),
  end_date: z.string().date().nullish(),
  planned_end_date: z.string().date().nullish(),
  status: z.enum(['waitlisted', 'enrolled', 'active', 'inactive', 'completed', 'withdrawn', 'terminated']),
  waitlist_date: z.string().date().nullish(),
  waitlist_rank: z.number().int().nullish(),
  enrollment_reason: z.string().nullish(),
  exit_reason: z.enum(['program_completed', 'moved_out_of_area', 'family_request', 'enrolled_in_school', 'over_income', 'attendance_issues', 'behavior_issues', 'deceased', 'other']).nullish(),
  exit_reason_detail: z.string().nullish(),
  milestones: z.array(z.unknown()).nullish(),
  recertification_due_date: z.string().date().nullish(),
  recertification_status: z.enum(['current', 'due_soon', 'overdue', 'in_progress']).nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateEnrollmentSchema = z.object({
  enrollment_number: z.string(),
  program_type: z.enum(['head_start', 'early_head_start', 'nc_pre_k', 'daycare', 'csbg_case_management', 'energy_assistance', 'weatherization', 'senior_meals_home_delivered', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_foster_grandparent', 'volunteer_scsep']),
  program_year: z.string(),
  funding_source: z.enum(['federal_head_start', 'nc_pre_k', 'csbg', 'liheap', 'weatherization_doe', 'weatherization_liheap', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay']),
  start_date: z.string().date(),
  end_date: z.string().date().nullish(),
  planned_end_date: z.string().date().nullish(),
  status: z.enum(['waitlisted', 'enrolled', 'active', 'inactive', 'completed', 'withdrawn', 'terminated']),
  waitlist_date: z.string().date().nullish(),
  waitlist_rank: z.number().int().nullish(),
  enrollment_reason: z.string().nullish(),
  exit_reason: z.enum(['program_completed', 'moved_out_of_area', 'family_request', 'enrolled_in_school', 'over_income', 'attendance_issues', 'behavior_issues', 'deceased', 'other']).nullish(),
  exit_reason_detail: z.string().nullish(),
  milestones: z.array(z.unknown()).nullish(),
  recertification_due_date: z.string().date().nullish(),
  recertification_status: z.enum(['current', 'due_soon', 'overdue', 'in_progress']).nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Enrollment = z.infer<typeof EnrollmentSchema>;
export type CreateEnrollment = z.infer<typeof CreateEnrollmentSchema>;
export type UpdateEnrollment = z.infer<typeof UpdateEnrollmentSchema>;
