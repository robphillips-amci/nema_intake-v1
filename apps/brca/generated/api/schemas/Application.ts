import { z } from 'zod';

// Full schema with all database fields
export const ApplicationSchema = z.object({
  application_number: z.string(),
  application_date: z.coerce.date(),
  application_method: z.enum(['in_person', 'kiosk', 'online_portal', 'phone', 'mail']),
  programs_requested: z.array(z.unknown()),
  priority_score: z.number().int().nullish(),
  homeless_points: z.number().int().nullish(),
  foster_child_points: z.number().int().nullish(),
  working_parent_points: z.number().int().nullish(),
  over_income_points: z.number().int().nullish(),
  referral_source: z.string().nullish(),
  status: z.enum(['draft', 'submitted', 'under_review', 'documents_needed', 'eligibility_determined', 'approved', 'denied', 'withdrawn']),
  submission_complete: z.boolean(),
  reviewed_by: z.string().nullish(),
  reviewed_date: z.coerce.date().nullish(),
  determination_date: z.coerce.date().nullish(),
  determination_letter_sent: z.boolean().nullish(),
  determination_letter_sent_date: z.coerce.date().nullish(),
  notes: z.string().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateApplicationSchema = z.object({
  application_number: z.string(),
  application_date: z.string().date(),
  application_method: z.enum(['in_person', 'kiosk', 'online_portal', 'phone', 'mail']),
  programs_requested: z.array(z.unknown()),
  priority_score: z.number().int().nullish(),
  homeless_points: z.number().int().nullish(),
  foster_child_points: z.number().int().nullish(),
  working_parent_points: z.number().int().nullish(),
  over_income_points: z.number().int().nullish(),
  referral_source: z.string().nullish(),
  status: z.enum(['draft', 'submitted', 'under_review', 'documents_needed', 'eligibility_determined', 'approved', 'denied', 'withdrawn']),
  submission_complete: z.boolean(),
  reviewed_by: z.string().nullish(),
  reviewed_date: z.string().date().nullish(),
  determination_date: z.string().date().nullish(),
  determination_letter_sent: z.boolean().nullish(),
  determination_letter_sent_date: z.string().date().nullish(),
  notes: z.string().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateApplicationSchema = z.object({
  application_number: z.string(),
  application_date: z.string().date(),
  application_method: z.enum(['in_person', 'kiosk', 'online_portal', 'phone', 'mail']),
  programs_requested: z.array(z.unknown()),
  priority_score: z.number().int().nullish(),
  homeless_points: z.number().int().nullish(),
  foster_child_points: z.number().int().nullish(),
  working_parent_points: z.number().int().nullish(),
  over_income_points: z.number().int().nullish(),
  referral_source: z.string().nullish(),
  status: z.enum(['draft', 'submitted', 'under_review', 'documents_needed', 'eligibility_determined', 'approved', 'denied', 'withdrawn']),
  submission_complete: z.boolean(),
  reviewed_by: z.string().nullish(),
  reviewed_date: z.string().date().nullish(),
  determination_date: z.string().date().nullish(),
  determination_letter_sent: z.boolean().nullish(),
  determination_letter_sent_date: z.string().date().nullish(),
  notes: z.string().nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Application = z.infer<typeof ApplicationSchema>;
export type CreateApplication = z.infer<typeof CreateApplicationSchema>;
export type UpdateApplication = z.infer<typeof UpdateApplicationSchema>;
