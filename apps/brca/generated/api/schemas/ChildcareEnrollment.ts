import { z } from 'zod';

// Full schema with all database fields
export const ChildcareEnrollmentSchema = z.object({
  child_id: z.string(),
  program_specific_type: z.enum(['head_start', 'early_head_start', 'nc_pre_k', 'licensed_daycare']),
  funded_slot_type: z.enum(['head_start_100', 'early_head_start_100', 'nc_pre_k_state', 'head_start_10_over_income', 'private_pay', 'blended']),
  classroom_id: z.string().nullish(),
  classroom_name: z.string().nullish(),
  primary_teacher: z.string().nullish(),
  schedule: z.unknown().nullish(),
  transportation: z.unknown().nullish(),
  authorized_pickups: z.array(z.unknown()).nullish(),
  special_needs: z.unknown().nullish(),
  allergies: z.array(z.unknown()).nullish(),
  dietary_restrictions: z.array(z.unknown()).nullish(),
  health_requirements_met: z.unknown().nullish(),
  consents: z.unknown().nullish(),
  parent_engagement: z.unknown().nullish(),
  child_outcomes: z.unknown().nullish(),
  attendance_summary: z.unknown().nullish(),
  meals_summary: z.unknown().nullish(),
  tuition_amount_monthly: z.unknown().nullish(),
  tuition_payment_status: z.enum(['not_applicable', 'current', 'past_due', 'payment_plan']).nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateChildcareEnrollmentSchema = z.object({
  child_id: z.string(),
  program_specific_type: z.enum(['head_start', 'early_head_start', 'nc_pre_k', 'licensed_daycare']),
  funded_slot_type: z.enum(['head_start_100', 'early_head_start_100', 'nc_pre_k_state', 'head_start_10_over_income', 'private_pay', 'blended']),
  classroom_id: z.string().nullish(),
  classroom_name: z.string().nullish(),
  primary_teacher: z.string().nullish(),
  schedule: z.unknown().nullish(),
  transportation: z.unknown().nullish(),
  authorized_pickups: z.array(z.unknown()).nullish(),
  special_needs: z.unknown().nullish(),
  allergies: z.array(z.unknown()).nullish(),
  dietary_restrictions: z.array(z.unknown()).nullish(),
  health_requirements_met: z.unknown().nullish(),
  consents: z.unknown().nullish(),
  parent_engagement: z.unknown().nullish(),
  child_outcomes: z.unknown().nullish(),
  attendance_summary: z.unknown().nullish(),
  meals_summary: z.unknown().nullish(),
  tuition_amount_monthly: z.unknown().nullish(),
  tuition_payment_status: z.enum(['not_applicable', 'current', 'past_due', 'payment_plan']).nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateChildcareEnrollmentSchema = z.object({
  child_id: z.string(),
  program_specific_type: z.enum(['head_start', 'early_head_start', 'nc_pre_k', 'licensed_daycare']),
  funded_slot_type: z.enum(['head_start_100', 'early_head_start_100', 'nc_pre_k_state', 'head_start_10_over_income', 'private_pay', 'blended']),
  classroom_id: z.string().nullish(),
  classroom_name: z.string().nullish(),
  primary_teacher: z.string().nullish(),
  schedule: z.unknown().nullish(),
  transportation: z.unknown().nullish(),
  authorized_pickups: z.array(z.unknown()).nullish(),
  special_needs: z.unknown().nullish(),
  allergies: z.array(z.unknown()).nullish(),
  dietary_restrictions: z.array(z.unknown()).nullish(),
  health_requirements_met: z.unknown().nullish(),
  consents: z.unknown().nullish(),
  parent_engagement: z.unknown().nullish(),
  child_outcomes: z.unknown().nullish(),
  attendance_summary: z.unknown().nullish(),
  meals_summary: z.unknown().nullish(),
  tuition_amount_monthly: z.unknown().nullish(),
  tuition_payment_status: z.enum(['not_applicable', 'current', 'past_due', 'payment_plan']).nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type ChildcareEnrollment = z.infer<typeof ChildcareEnrollmentSchema>;
export type CreateChildcareEnrollment = z.infer<typeof CreateChildcareEnrollmentSchema>;
export type UpdateChildcareEnrollment = z.infer<typeof UpdateChildcareEnrollmentSchema>;
