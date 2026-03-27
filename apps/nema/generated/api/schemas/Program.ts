import { z } from 'zod';

// Full schema with all database fields
export const ProgramSchema = z.object({
  program_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_type: z.enum(['fema_ihp_housing', 'fema_ihp_ona', 'sba_disaster_loan', 'red_cross', 'state_grant', 'county_grant', 'nonprofit', 'utility_assistance', 'crisis_counseling', 'legal_services', 'case_management']),
  category: z.enum(['housing', 'personal_property', 'financial', 'health', 'employment', 'services']),
  administering_agency: z.string(),
  is_federal: z.boolean(),
  requires_fema_registration: z.boolean().nullish(),
  external_application_url: z.string().nullish(),
  external_application_instructions: z.string().nullish(),
  can_apply_internally: z.boolean(),
  eligibility_summary: z.string(),
  applies_to: z.enum(['household', 'individual']),
  assistance_type: z.enum(['cash_grant', 'loan', 'services', 'temporary_housing', 'home_repair', 'personal_property_replacement']),
  max_benefit_amount: z.unknown().nullish(),
  requires_citizenship: z.boolean(),
  income_limit_fpl_percent: z.number().int().nullish(),
  dob_category: z.enum(['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt']),
  priority_order: z.number().int(),
  is_active: z.boolean(),
  status: z.enum(['active', 'suspended', 'discontinued']),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateProgramSchema = z.object({
  program_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_type: z.enum(['fema_ihp_housing', 'fema_ihp_ona', 'sba_disaster_loan', 'red_cross', 'state_grant', 'county_grant', 'nonprofit', 'utility_assistance', 'crisis_counseling', 'legal_services', 'case_management']),
  category: z.enum(['housing', 'personal_property', 'financial', 'health', 'employment', 'services']),
  administering_agency: z.string(),
  is_federal: z.boolean(),
  requires_fema_registration: z.boolean().nullish(),
  external_application_url: z.string().nullish(),
  external_application_instructions: z.string().nullish(),
  can_apply_internally: z.boolean(),
  eligibility_summary: z.string(),
  applies_to: z.enum(['household', 'individual']),
  assistance_type: z.enum(['cash_grant', 'loan', 'services', 'temporary_housing', 'home_repair', 'personal_property_replacement']),
  max_benefit_amount: z.unknown().nullish(),
  requires_citizenship: z.boolean(),
  income_limit_fpl_percent: z.number().int().nullish(),
  dob_category: z.enum(['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt']),
  priority_order: z.number().int(),
  is_active: z.boolean(),
  status: z.enum(['active', 'suspended', 'discontinued'])
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateProgramSchema = z.object({
  program_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_type: z.enum(['fema_ihp_housing', 'fema_ihp_ona', 'sba_disaster_loan', 'red_cross', 'state_grant', 'county_grant', 'nonprofit', 'utility_assistance', 'crisis_counseling', 'legal_services', 'case_management']),
  category: z.enum(['housing', 'personal_property', 'financial', 'health', 'employment', 'services']),
  administering_agency: z.string(),
  is_federal: z.boolean(),
  requires_fema_registration: z.boolean().nullish(),
  external_application_url: z.string().nullish(),
  external_application_instructions: z.string().nullish(),
  can_apply_internally: z.boolean(),
  eligibility_summary: z.string(),
  applies_to: z.enum(['household', 'individual']),
  assistance_type: z.enum(['cash_grant', 'loan', 'services', 'temporary_housing', 'home_repair', 'personal_property_replacement']),
  max_benefit_amount: z.unknown().nullish(),
  requires_citizenship: z.boolean(),
  income_limit_fpl_percent: z.number().int().nullish(),
  dob_category: z.enum(['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt']),
  priority_order: z.number().int(),
  is_active: z.boolean(),
  status: z.enum(['active', 'suspended', 'discontinued']),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Program = z.infer<typeof ProgramSchema>;
export type CreateProgram = z.infer<typeof CreateProgramSchema>;
export type UpdateProgram = z.infer<typeof UpdateProgramSchema>;
