import { z } from 'zod';

// Full schema with all database fields
export const PersonSchema = z.object({
  household_id: z.string().uuid().nullish(),
  first_name: z.string(),
  middle_name: z.string().nullish(),
  last_name: z.string(),
  suffix: z.string().nullish(),
  date_of_birth: z.coerce.date(),
  age: z.number().int().nullish(),
  ssn: z.string().nullish(),
  gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']).nullish(),
  race: z.array(z.unknown()).nullish(),
  ethnicity: z.enum(['hispanic_latino', 'not_hispanic_latino']).nullish(),
  relationship_to_head: z.enum(['head_of_household', 'spouse', 'partner', 'child', 'parent', 'grandparent', 'grandchild', 'sibling', 'other_relative', 'unrelated']),
  roles: z.array(z.unknown()).nullish(),
  primary_language: z.enum(['english', 'spanish', 'other']),
  disabled: z.boolean().nullish(),
  disability_type: z.array(z.string()).nullish(),
  foster_child: z.boolean().nullish(),
  homeless: z.boolean().nullish(),
  veteran: z.boolean().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  emergency_contact_name: z.string().nullish(),
  emergency_contact_phone: z.string().nullish(),
  emergency_contact_relationship: z.string().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreatePersonSchema = z.object({
  household_id: z.string().uuid().nullish(),
  first_name: z.string(),
  middle_name: z.string().nullish(),
  last_name: z.string(),
  suffix: z.string().nullish(),
  date_of_birth: z.string().date(),
  age: z.number().int().nullish(),
  ssn: z.string().nullish(),
  gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']).nullish(),
  race: z.array(z.unknown()).nullish(),
  ethnicity: z.enum(['hispanic_latino', 'not_hispanic_latino']).nullish(),
  relationship_to_head: z.enum(['head_of_household', 'spouse', 'partner', 'child', 'parent', 'grandparent', 'grandchild', 'sibling', 'other_relative', 'unrelated']),
  roles: z.array(z.unknown()).nullish(),
  primary_language: z.enum(['english', 'spanish', 'other']),
  disabled: z.boolean().nullish(),
  disability_type: z.array(z.string()).nullish(),
  foster_child: z.boolean().nullish(),
  homeless: z.boolean().nullish(),
  veteran: z.boolean().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  emergency_contact_name: z.string().nullish(),
  emergency_contact_phone: z.string().nullish(),
  emergency_contact_relationship: z.string().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdatePersonSchema = z.object({
  household_id: z.string().uuid().nullish(),
  first_name: z.string(),
  middle_name: z.string().nullish(),
  last_name: z.string(),
  suffix: z.string().nullish(),
  date_of_birth: z.string().date(),
  age: z.number().int().nullish(),
  ssn: z.string().nullish(),
  gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']).nullish(),
  race: z.array(z.unknown()).nullish(),
  ethnicity: z.enum(['hispanic_latino', 'not_hispanic_latino']).nullish(),
  relationship_to_head: z.enum(['head_of_household', 'spouse', 'partner', 'child', 'parent', 'grandparent', 'grandchild', 'sibling', 'other_relative', 'unrelated']),
  roles: z.array(z.unknown()).nullish(),
  primary_language: z.enum(['english', 'spanish', 'other']),
  disabled: z.boolean().nullish(),
  disability_type: z.array(z.string()).nullish(),
  foster_child: z.boolean().nullish(),
  homeless: z.boolean().nullish(),
  veteran: z.boolean().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  emergency_contact_name: z.string().nullish(),
  emergency_contact_phone: z.string().nullish(),
  emergency_contact_relationship: z.string().nullish(),
  version: z.number().int().optional()
}).partial();

export type Person = z.infer<typeof PersonSchema>;
export type CreatePerson = z.infer<typeof CreatePersonSchema>;
export type UpdatePerson = z.infer<typeof UpdatePersonSchema>;
