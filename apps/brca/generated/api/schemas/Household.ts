import { z } from 'zod';

// Full schema with all database fields
export const HouseholdSchema = z.object({
  household_number: z.string(),
  primary_address: z.string(),
  mailing_address: z.string().nullish(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullish(),
  email: z.string().nullish(),
  preferred_contact_method: z.enum(['phone', 'text', 'email', 'mail']),
  preferred_language: z.enum(['english', 'spanish', 'other']),
  other_language: z.string().nullish(),
  household_size: z.number().int(),
  total_annual_income: z.unknown(),
  income_verified_date: z.coerce.date().nullish(),
  income_verification_expiry: z.coerce.date().nullish(),
  county: z.string(),
  homeless: z.boolean(),
  veteran_household: z.boolean(),
  receives_snap: z.boolean(),
  receives_tanf: z.boolean(),
  receives_ssi: z.boolean(),
  consent_share_information: z.boolean(),
  consent_date: z.coerce.date().nullish(),
  status: z.enum(['active', 'inactive', 'archived']),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateHouseholdSchema = z.object({
  household_number: z.string(),
  primary_address: z.string(),
  mailing_address: z.string().nullish(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullish(),
  email: z.string().nullish(),
  preferred_contact_method: z.enum(['phone', 'text', 'email', 'mail']),
  preferred_language: z.enum(['english', 'spanish', 'other']),
  other_language: z.string().nullish(),
  household_size: z.number().int(),
  total_annual_income: z.unknown(),
  income_verified_date: z.string().date().nullish(),
  income_verification_expiry: z.string().date().nullish(),
  county: z.string(),
  homeless: z.boolean(),
  veteran_household: z.boolean(),
  receives_snap: z.boolean(),
  receives_tanf: z.boolean(),
  receives_ssi: z.boolean(),
  consent_share_information: z.boolean(),
  consent_date: z.string().date().nullish(),
  status: z.enum(['active', 'inactive', 'archived'])
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateHouseholdSchema = z.object({
  household_number: z.string(),
  primary_address: z.string(),
  mailing_address: z.string().nullish(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullish(),
  email: z.string().nullish(),
  preferred_contact_method: z.enum(['phone', 'text', 'email', 'mail']),
  preferred_language: z.enum(['english', 'spanish', 'other']),
  other_language: z.string().nullish(),
  household_size: z.number().int(),
  total_annual_income: z.unknown(),
  income_verified_date: z.string().date().nullish(),
  income_verification_expiry: z.string().date().nullish(),
  county: z.string(),
  homeless: z.boolean(),
  veteran_household: z.boolean(),
  receives_snap: z.boolean(),
  receives_tanf: z.boolean(),
  receives_ssi: z.boolean(),
  consent_share_information: z.boolean(),
  consent_date: z.string().date().nullish(),
  status: z.enum(['active', 'inactive', 'archived']),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Household = z.infer<typeof HouseholdSchema>;
export type CreateHousehold = z.infer<typeof CreateHouseholdSchema>;
export type UpdateHousehold = z.infer<typeof UpdateHouseholdSchema>;
