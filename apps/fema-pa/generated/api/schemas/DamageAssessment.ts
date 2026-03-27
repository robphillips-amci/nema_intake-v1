import { z } from 'zod';

// Full schema with all database fields
export const DamageAssessmentSchema = z.object({
  assessment_id: z.string(),
  facility_id: z.string().uuid(),
  disaster_number: z.string(),
  assessment_date: z.coerce.date(),
  assessor_name: z.string(),
  damage_category: z.enum(['none', 'minor', 'major', 'destroyed']),
  estimated_damage_cost: z.unknown().nullish(),
  damage_description: z.string(),
  damage_photos: z.array(z.string()).nullish(),
  gps_coordinates: z.unknown().nullish(),
  in_designated_area: z.boolean().nullish(),
  preliminary_eligibility: z.enum(['eligible', 'questionable', 'ineligible', 'needs_ehp_review']).nullish(),
  recommended_category: z.enum(['a', 'b', 'c', 'd', 'e', 'f', 'g']).nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string(),
  assigned_to: z.union([z.null(), z.string().uuid()]).optional(),
  assigned_at: z.union([z.null(), z.coerce.date()]).optional(),
  assigned_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateDamageAssessmentSchema = z.object({
  assessment_id: z.string(),
  facility_id: z.string().uuid(),
  disaster_number: z.string(),
  assessment_date: z.string().date(),
  assessor_name: z.string(),
  damage_category: z.enum(['none', 'minor', 'major', 'destroyed']),
  estimated_damage_cost: z.unknown().nullish(),
  damage_description: z.string(),
  damage_photos: z.array(z.string()).nullish(),
  gps_coordinates: z.unknown().nullish(),
  in_designated_area: z.boolean().nullish(),
  preliminary_eligibility: z.enum(['eligible', 'questionable', 'ineligible', 'needs_ehp_review']).nullish(),
  recommended_category: z.enum(['a', 'b', 'c', 'd', 'e', 'f', 'g']).nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateDamageAssessmentSchema = z.object({
  assessment_id: z.string(),
  facility_id: z.string().uuid(),
  disaster_number: z.string(),
  assessment_date: z.string().date(),
  assessor_name: z.string(),
  damage_category: z.enum(['none', 'minor', 'major', 'destroyed']),
  estimated_damage_cost: z.unknown().nullish(),
  damage_description: z.string(),
  damage_photos: z.array(z.string()).nullish(),
  gps_coordinates: z.unknown().nullish(),
  in_designated_area: z.boolean().nullish(),
  preliminary_eligibility: z.enum(['eligible', 'questionable', 'ineligible', 'needs_ehp_review']).nullish(),
  recommended_category: z.enum(['a', 'b', 'c', 'd', 'e', 'f', 'g']).nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  assigned_to: z.union([z.null(), z.string().uuid()]).optional(),
  assigned_at: z.union([z.null(), z.coerce.date()]).optional(),
  assigned_by: z.union([z.null(), z.string().uuid()]).optional(),
  version: z.number().int().optional()
}).partial();

export type DamageAssessment = z.infer<typeof DamageAssessmentSchema>;
export type CreateDamageAssessment = z.infer<typeof CreateDamageAssessmentSchema>;
export type UpdateDamageAssessment = z.infer<typeof UpdateDamageAssessmentSchema>;
