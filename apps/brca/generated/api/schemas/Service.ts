import { z } from 'zod';

// Full schema with all database fields
export const ServiceSchema = z.object({
  service_number: z.string(),
  service_category: z.enum(['emergency_assistance', 'employment_services', 'education_services', 'income_management', 'housing_services', 'health_services', 'nutrition_services', 'childcare_services', 'senior_services', 'transportation', 'legal_services', 'crisis_intervention', 'other']),
  service_type: z.string(),
  service_date: z.coerce.date(),
  quantity: z.unknown().nullish(),
  unit: z.string().nullish(),
  dollar_value: z.unknown().nullish(),
  funding_source: z.enum(['csbg', 'liheap_energy_assistance', 'liheap_weatherization', 'head_start', 'older_americans_act', 'cdbg', 'other_federal', 'state', 'local', 'private_donation']),
  provided_by: z.string(),
  location: z.enum(['office', 'home_visit', 'community_site', 'phone', 'online', 'other']).nullish(),
  description: z.string().nullish(),
  outcome: z.string().nullish(),
  follow_up_needed: z.boolean().nullish(),
  follow_up_date: z.coerce.date().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateServiceSchema = z.object({
  service_number: z.string(),
  service_category: z.enum(['emergency_assistance', 'employment_services', 'education_services', 'income_management', 'housing_services', 'health_services', 'nutrition_services', 'childcare_services', 'senior_services', 'transportation', 'legal_services', 'crisis_intervention', 'other']),
  service_type: z.string(),
  service_date: z.string().date(),
  quantity: z.unknown().nullish(),
  unit: z.string().nullish(),
  dollar_value: z.unknown().nullish(),
  funding_source: z.enum(['csbg', 'liheap_energy_assistance', 'liheap_weatherization', 'head_start', 'older_americans_act', 'cdbg', 'other_federal', 'state', 'local', 'private_donation']),
  provided_by: z.string(),
  location: z.enum(['office', 'home_visit', 'community_site', 'phone', 'online', 'other']).nullish(),
  description: z.string().nullish(),
  outcome: z.string().nullish(),
  follow_up_needed: z.boolean().nullish(),
  follow_up_date: z.string().date().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateServiceSchema = z.object({
  service_number: z.string(),
  service_category: z.enum(['emergency_assistance', 'employment_services', 'education_services', 'income_management', 'housing_services', 'health_services', 'nutrition_services', 'childcare_services', 'senior_services', 'transportation', 'legal_services', 'crisis_intervention', 'other']),
  service_type: z.string(),
  service_date: z.string().date(),
  quantity: z.unknown().nullish(),
  unit: z.string().nullish(),
  dollar_value: z.unknown().nullish(),
  funding_source: z.enum(['csbg', 'liheap_energy_assistance', 'liheap_weatherization', 'head_start', 'older_americans_act', 'cdbg', 'other_federal', 'state', 'local', 'private_donation']),
  provided_by: z.string(),
  location: z.enum(['office', 'home_visit', 'community_site', 'phone', 'online', 'other']).nullish(),
  description: z.string().nullish(),
  outcome: z.string().nullish(),
  follow_up_needed: z.boolean().nullish(),
  follow_up_date: z.string().date().nullish(),
  version: z.number().int().optional()
}).partial();

export type Service = z.infer<typeof ServiceSchema>;
export type CreateService = z.infer<typeof CreateServiceSchema>;
export type UpdateService = z.infer<typeof UpdateServiceSchema>;
