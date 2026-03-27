import { z } from 'zod';

// Full schema with all database fields
export const ProjectWorksheetSchema = z.object({
  pw_number: z.string(),
  disaster_number: z.string(),
  fema_pa_id: z.string(),
  project_title: z.string(),
  damage_description: z.string(),
  scope_of_work: z.string(),
  category: z.enum(['a_debris_removal', 'b_emergency_protective', 'c_roads_bridges', 'd_water_control', 'e_buildings_equipment', 'f_utilities', 'g_parks_recreation']),
  project_size: z.enum(['small', 'large']).nullish(),
  estimated_cost: z.unknown(),
  actual_cost: z.unknown().nullish(),
  federal_share_percentage: z.unknown().nullish(),
  incident_start_date: z.coerce.date(),
  incident_end_date: z.coerce.date().nullish(),
  rpa_submission_deadline: z.coerce.date().nullish(),
  completion_deadline: z.coerce.date().nullish(),
  work_type: z.enum(['emergency', 'permanent', 'improved_project', 'alternate_project']),
  primary_facility_id: z.union([z.null(), z.string().uuid()]).optional(),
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
  assigned_by: z.union([z.null(), z.string().uuid()]).optional(),
  sla_target_at: z.coerce.date().nullish(),
  sla_breached_at: z.coerce.date().nullish()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateProjectWorksheetSchema = z.object({
  pw_number: z.string(),
  disaster_number: z.string(),
  fema_pa_id: z.string(),
  project_title: z.string(),
  damage_description: z.string(),
  scope_of_work: z.string(),
  category: z.enum(['a_debris_removal', 'b_emergency_protective', 'c_roads_bridges', 'd_water_control', 'e_buildings_equipment', 'f_utilities', 'g_parks_recreation']),
  project_size: z.enum(['small', 'large']).nullish(),
  estimated_cost: z.unknown(),
  actual_cost: z.unknown().nullish(),
  federal_share_percentage: z.unknown().nullish(),
  incident_start_date: z.string().date(),
  incident_end_date: z.string().date().nullish(),
  rpa_submission_deadline: z.string().date().nullish(),
  completion_deadline: z.string().date().nullish(),
  work_type: z.enum(['emergency', 'permanent', 'improved_project', 'alternate_project']),
  primary_facility_id: z.union([z.null(), z.string().uuid()]).optional(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateProjectWorksheetSchema = z.object({
  pw_number: z.string(),
  disaster_number: z.string(),
  fema_pa_id: z.string(),
  project_title: z.string(),
  damage_description: z.string(),
  scope_of_work: z.string(),
  category: z.enum(['a_debris_removal', 'b_emergency_protective', 'c_roads_bridges', 'd_water_control', 'e_buildings_equipment', 'f_utilities', 'g_parks_recreation']),
  project_size: z.enum(['small', 'large']).nullish(),
  estimated_cost: z.unknown(),
  actual_cost: z.unknown().nullish(),
  federal_share_percentage: z.unknown().nullish(),
  incident_start_date: z.string().date(),
  incident_end_date: z.string().date().nullish(),
  rpa_submission_deadline: z.string().date().nullish(),
  completion_deadline: z.string().date().nullish(),
  work_type: z.enum(['emergency', 'permanent', 'improved_project', 'alternate_project']),
  primary_facility_id: z.union([z.null(), z.string().uuid()]).optional(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  assigned_to: z.union([z.null(), z.string().uuid()]).optional(),
  assigned_at: z.union([z.null(), z.coerce.date()]).optional(),
  assigned_by: z.union([z.null(), z.string().uuid()]).optional(),
  sla_target_at: z.coerce.date().nullish(),
  sla_breached_at: z.coerce.date().nullish(),
  version: z.number().int().optional()
}).partial();

export type ProjectWorksheet = z.infer<typeof ProjectWorksheetSchema>;
export type CreateProjectWorksheet = z.infer<typeof CreateProjectWorksheetSchema>;
export type UpdateProjectWorksheet = z.infer<typeof UpdateProjectWorksheetSchema>;
