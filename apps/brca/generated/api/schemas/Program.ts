import { z } from 'zod';

// Full schema with all database fields
export const ProgramSchema = z.object({
  program_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_type: z.enum(['head_start', 'early_head_start', 'nc_prek', 'daycare', 'csbg', 'energy_assistance', 'weatherization', 'senior_meals_home', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_fgp', 'volunteer_scsep']),
  category: z.enum(['early_childhood', 'energy', 'housing', 'senior_services', 'case_management', 'volunteer']),
  eligibility_summary: z.string(),
  applies_to: z.enum(['household', 'person']),
  person_role_filter: z.array(z.unknown()).nullish(),
  funding_source: z.enum(['federal_head_start', 'nc_prek', 'csbg', 'liheap', 'weatherization_doe', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay', 'other']),
  application_period: z.enum(['year_round', 'seasonal', 'waitlist_only']),
  application_open_date: z.coerce.date().nullish(),
  application_close_date: z.coerce.date().nullish(),
  max_enrollment: z.number().int().nullish(),
  current_enrollment: z.number().int().nullish(),
  waitlist_enabled: z.boolean(),
  required_documents: z.array(z.unknown()).nullish(),
  income_limit_fpl_percent: z.number().int().nullish(),
  categorical_eligibility: z.array(z.unknown()).nullish(),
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
  program_type: z.enum(['head_start', 'early_head_start', 'nc_prek', 'daycare', 'csbg', 'energy_assistance', 'weatherization', 'senior_meals_home', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_fgp', 'volunteer_scsep']),
  category: z.enum(['early_childhood', 'energy', 'housing', 'senior_services', 'case_management', 'volunteer']),
  eligibility_summary: z.string(),
  applies_to: z.enum(['household', 'person']),
  person_role_filter: z.array(z.unknown()).nullish(),
  funding_source: z.enum(['federal_head_start', 'nc_prek', 'csbg', 'liheap', 'weatherization_doe', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay', 'other']),
  application_period: z.enum(['year_round', 'seasonal', 'waitlist_only']),
  application_open_date: z.string().date().nullish(),
  application_close_date: z.string().date().nullish(),
  max_enrollment: z.number().int().nullish(),
  current_enrollment: z.number().int().nullish(),
  waitlist_enabled: z.boolean(),
  required_documents: z.array(z.unknown()).nullish(),
  income_limit_fpl_percent: z.number().int().nullish(),
  categorical_eligibility: z.array(z.unknown()).nullish(),
  is_active: z.boolean(),
  status: z.enum(['active', 'suspended', 'discontinued'])
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateProgramSchema = z.object({
  program_code: z.string(),
  name: z.string(),
  description: z.string(),
  program_type: z.enum(['head_start', 'early_head_start', 'nc_prek', 'daycare', 'csbg', 'energy_assistance', 'weatherization', 'senior_meals_home', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_fgp', 'volunteer_scsep']),
  category: z.enum(['early_childhood', 'energy', 'housing', 'senior_services', 'case_management', 'volunteer']),
  eligibility_summary: z.string(),
  applies_to: z.enum(['household', 'person']),
  person_role_filter: z.array(z.unknown()).nullish(),
  funding_source: z.enum(['federal_head_start', 'nc_prek', 'csbg', 'liheap', 'weatherization_doe', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay', 'other']),
  application_period: z.enum(['year_round', 'seasonal', 'waitlist_only']),
  application_open_date: z.string().date().nullish(),
  application_close_date: z.string().date().nullish(),
  max_enrollment: z.number().int().nullish(),
  current_enrollment: z.number().int().nullish(),
  waitlist_enabled: z.boolean(),
  required_documents: z.array(z.unknown()).nullish(),
  income_limit_fpl_percent: z.number().int().nullish(),
  categorical_eligibility: z.array(z.unknown()).nullish(),
  is_active: z.boolean(),
  status: z.enum(['active', 'suspended', 'discontinued']),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Program = z.infer<typeof ProgramSchema>;
export type CreateProgram = z.infer<typeof CreateProgramSchema>;
export type UpdateProgram = z.infer<typeof UpdateProgramSchema>;
