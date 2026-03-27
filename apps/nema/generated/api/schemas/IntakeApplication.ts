import { z } from 'zod';

// Full schema with all database fields
export const IntakeApplicationSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.union([z.null(), z.string().uuid()]).optional(),
  application_number: z.string(),
  verification_code: z.string(),
  phone_number: z.string(),
  current_section: z.enum(['contact', 'household', 'members', 'income', 'damage', 'insurance', 'previous_assistance', 'review']),
  current_step: z.number().int(),
  completed_sections: z.array(z.string()).nullish(),
  answers: z.unknown().nullish(),
  started_at: z.coerce.date(),
  last_saved_at: z.coerce.date().nullish(),
  submitted_at: z.coerce.date().nullish(),
  submission_ip: z.string().nullish(),
  device_type: z.enum(['mobile', 'tablet', 'desktop']).nullish(),
  language_used: z.enum(['english', 'spanish']),
  assisted_by: z.string().nullish(),
  status: z.enum(['in_progress', 'submitted', 'processing', 'completed', 'abandoned']),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateIntakeApplicationSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.union([z.null(), z.string().uuid()]).optional(),
  application_number: z.string(),
  verification_code: z.string(),
  phone_number: z.string(),
  current_section: z.enum(['contact', 'household', 'members', 'income', 'damage', 'insurance', 'previous_assistance', 'review']),
  current_step: z.number().int(),
  completed_sections: z.array(z.string()).nullish(),
  answers: z.unknown().nullish(),
  started_at: z.string().datetime(),
  last_saved_at: z.string().datetime().nullish(),
  submitted_at: z.string().datetime().nullish(),
  submission_ip: z.string().nullish(),
  device_type: z.enum(['mobile', 'tablet', 'desktop']).nullish(),
  language_used: z.enum(['english', 'spanish']),
  assisted_by: z.string().nullish(),
  status: z.enum(['in_progress', 'submitted', 'processing', 'completed', 'abandoned'])
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateIntakeApplicationSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.union([z.null(), z.string().uuid()]).optional(),
  application_number: z.string(),
  verification_code: z.string(),
  phone_number: z.string(),
  current_section: z.enum(['contact', 'household', 'members', 'income', 'damage', 'insurance', 'previous_assistance', 'review']),
  current_step: z.number().int(),
  completed_sections: z.array(z.string()).nullish(),
  answers: z.unknown().nullish(),
  started_at: z.string().datetime(),
  last_saved_at: z.string().datetime().nullish(),
  submitted_at: z.string().datetime().nullish(),
  submission_ip: z.string().nullish(),
  device_type: z.enum(['mobile', 'tablet', 'desktop']).nullish(),
  language_used: z.enum(['english', 'spanish']),
  assisted_by: z.string().nullish(),
  status: z.enum(['in_progress', 'submitted', 'processing', 'completed', 'abandoned']),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type IntakeApplication = z.infer<typeof IntakeApplicationSchema>;
export type CreateIntakeApplication = z.infer<typeof CreateIntakeApplicationSchema>;
export type UpdateIntakeApplication = z.infer<typeof UpdateIntakeApplicationSchema>;
