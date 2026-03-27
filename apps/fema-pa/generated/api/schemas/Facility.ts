import { z } from 'zod';

// Full schema with all database fields
export const FacilitySchema = z.object({
  facility_id: z.string(),
  facility_name: z.string(),
  address: z.string(),
  gps_coordinates: z.unknown(),
  year_built: z.number().int().nullish(),
  facility_type: z.enum(['building', 'road', 'bridge', 'utility', 'park', 'water_system', 'wastewater', 'other']),
  replacement_value: z.unknown().nullish(),
  insurance_carrier: z.string().nullish(),
  insurance_coverage_amount: z.unknown().nullish(),
  has_flood_insurance: z.boolean().nullish(),
  flood_zone: z.string().nullish(),
  in_sfha: z.boolean().nullish(),
  historic_register_status: z.enum(['listed', 'eligible', 'not_listed', 'unknown']).nullish(),
  historic_register_id: z.string().nullish(),
  pre_disaster_photos: z.array(z.string()).nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateFacilitySchema = z.object({
  facility_id: z.string(),
  facility_name: z.string(),
  address: z.string(),
  gps_coordinates: z.unknown(),
  year_built: z.number().int().nullish(),
  facility_type: z.enum(['building', 'road', 'bridge', 'utility', 'park', 'water_system', 'wastewater', 'other']),
  replacement_value: z.unknown().nullish(),
  insurance_carrier: z.string().nullish(),
  insurance_coverage_amount: z.unknown().nullish(),
  has_flood_insurance: z.boolean().nullish(),
  flood_zone: z.string().nullish(),
  in_sfha: z.boolean().nullish(),
  historic_register_status: z.enum(['listed', 'eligible', 'not_listed', 'unknown']).nullish(),
  historic_register_id: z.string().nullish(),
  pre_disaster_photos: z.array(z.string()).nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateFacilitySchema = z.object({
  facility_id: z.string(),
  facility_name: z.string(),
  address: z.string(),
  gps_coordinates: z.unknown(),
  year_built: z.number().int().nullish(),
  facility_type: z.enum(['building', 'road', 'bridge', 'utility', 'park', 'water_system', 'wastewater', 'other']),
  replacement_value: z.unknown().nullish(),
  insurance_carrier: z.string().nullish(),
  insurance_coverage_amount: z.unknown().nullish(),
  has_flood_insurance: z.boolean().nullish(),
  flood_zone: z.string().nullish(),
  in_sfha: z.boolean().nullish(),
  historic_register_status: z.enum(['listed', 'eligible', 'not_listed', 'unknown']).nullish(),
  historic_register_id: z.string().nullish(),
  pre_disaster_photos: z.array(z.string()).nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Facility = z.infer<typeof FacilitySchema>;
export type CreateFacility = z.infer<typeof CreateFacilitySchema>;
export type UpdateFacility = z.infer<typeof UpdateFacilitySchema>;
