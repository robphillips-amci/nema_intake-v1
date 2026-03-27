import { z } from 'zod';

// Full schema with all database fields
export const SurvivorSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.union([z.null(), z.string().uuid()]).optional(),
  first_name: z.string(),
  middle_name: z.string().nullish(),
  last_name: z.string(),
  date_of_birth: z.coerce.date(),
  ssn_last4: z.string().nullish(),
  has_full_ssn: z.boolean().nullish(),
  citizenship_status: z.enum(['us_citizen', 'permanent_resident', 'qualified_alien', 'other', 'decline_to_answer']).nullish(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullish(),
  email: z.string().nullish(),
  preferred_contact: z.enum(['phone', 'text', 'email']),
  preferred_language: z.enum(['english', 'spanish', 'other']),
  other_language: z.string().nullish(),
  is_head_of_household: z.boolean(),
  relationship_to_head: z.enum(['self', 'spouse', 'child', 'parent', 'grandparent', 'sibling', 'other']).nullish(),
  has_disability: z.boolean().nullish(),
  requires_accessibility: z.boolean().nullish(),
  is_veteran: z.boolean().nullish(),
  is_active_military: z.boolean().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateSurvivorSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.union([z.null(), z.string().uuid()]).optional(),
  first_name: z.string(),
  middle_name: z.string().nullish(),
  last_name: z.string(),
  date_of_birth: z.string().date(),
  ssn_last4: z.string().nullish(),
  has_full_ssn: z.boolean().nullish(),
  citizenship_status: z.enum(['us_citizen', 'permanent_resident', 'qualified_alien', 'other', 'decline_to_answer']).nullish(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullish(),
  email: z.string().nullish(),
  preferred_contact: z.enum(['phone', 'text', 'email']),
  preferred_language: z.enum(['english', 'spanish', 'other']),
  other_language: z.string().nullish(),
  is_head_of_household: z.boolean(),
  relationship_to_head: z.enum(['self', 'spouse', 'child', 'parent', 'grandparent', 'sibling', 'other']).nullish(),
  has_disability: z.boolean().nullish(),
  requires_accessibility: z.boolean().nullish(),
  is_veteran: z.boolean().nullish(),
  is_active_military: z.boolean().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateSurvivorSchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.union([z.null(), z.string().uuid()]).optional(),
  first_name: z.string(),
  middle_name: z.string().nullish(),
  last_name: z.string(),
  date_of_birth: z.string().date(),
  ssn_last4: z.string().nullish(),
  has_full_ssn: z.boolean().nullish(),
  citizenship_status: z.enum(['us_citizen', 'permanent_resident', 'qualified_alien', 'other', 'decline_to_answer']).nullish(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullish(),
  email: z.string().nullish(),
  preferred_contact: z.enum(['phone', 'text', 'email']),
  preferred_language: z.enum(['english', 'spanish', 'other']),
  other_language: z.string().nullish(),
  is_head_of_household: z.boolean(),
  relationship_to_head: z.enum(['self', 'spouse', 'child', 'parent', 'grandparent', 'sibling', 'other']).nullish(),
  has_disability: z.boolean().nullish(),
  requires_accessibility: z.boolean().nullish(),
  is_veteran: z.boolean().nullish(),
  is_active_military: z.boolean().nullish(),
  version: z.number().int().optional()
}).partial();

export type Survivor = z.infer<typeof SurvivorSchema>;
export type CreateSurvivor = z.infer<typeof CreateSurvivorSchema>;
export type UpdateSurvivor = z.infer<typeof UpdateSurvivorSchema>;
