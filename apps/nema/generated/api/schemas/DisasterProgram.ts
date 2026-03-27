import { z } from 'zod';

// Full schema with all database fields
export const DisasterProgramSchema = z.object({
  disaster_event_id: z.string().uuid(),
  program_id: z.string().uuid(),
  is_active: z.boolean(),
  custom_eligibility_rules: z.unknown().nullish(),
  funding_available: z.unknown().nullish(),
  funding_used: z.unknown().nullish(),
  max_applications: z.number().int().nullish(),
  current_applications: z.number().int().nullish(),
  priority_order: z.number().int(),
  custom_instructions: z.string().nullish(),
  application_deadline: z.coerce.date().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateDisasterProgramSchema = z.object({
  disaster_event_id: z.string().uuid(),
  program_id: z.string().uuid(),
  is_active: z.boolean(),
  custom_eligibility_rules: z.unknown().nullish(),
  funding_available: z.unknown().nullish(),
  funding_used: z.unknown().nullish(),
  max_applications: z.number().int().nullish(),
  current_applications: z.number().int().nullish(),
  priority_order: z.number().int(),
  custom_instructions: z.string().nullish(),
  application_deadline: z.string().date().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateDisasterProgramSchema = z.object({
  disaster_event_id: z.string().uuid(),
  program_id: z.string().uuid(),
  is_active: z.boolean(),
  custom_eligibility_rules: z.unknown().nullish(),
  funding_available: z.unknown().nullish(),
  funding_used: z.unknown().nullish(),
  max_applications: z.number().int().nullish(),
  current_applications: z.number().int().nullish(),
  priority_order: z.number().int(),
  custom_instructions: z.string().nullish(),
  application_deadline: z.string().date().nullish(),
  version: z.number().int().optional()
}).partial();

export type DisasterProgram = z.infer<typeof DisasterProgramSchema>;
export type CreateDisasterProgram = z.infer<typeof CreateDisasterProgramSchema>;
export type UpdateDisasterProgram = z.infer<typeof UpdateDisasterProgramSchema>;
