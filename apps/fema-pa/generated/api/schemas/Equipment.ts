import { z } from 'zod';

// Full schema with all database fields
export const EquipmentSchema = z.object({
  equipment_id: z.string(),
  description: z.string(),
  make_model_year: z.string().nullish(),
  vin_serial: z.string().nullish(),
  fema_cost_code: z.string(),
  fema_hourly_rate: z.unknown(),
  ownership_status: z.enum(['owned', 'leased', 'rented']),
  qr_tag_id: z.string().nullish(),
  condition_documentation: z.string().nullish(),
  normal_department: z.string().nullish(),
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
export const CreateEquipmentSchema = z.object({
  equipment_id: z.string(),
  description: z.string(),
  make_model_year: z.string().nullish(),
  vin_serial: z.string().nullish(),
  fema_cost_code: z.string(),
  fema_hourly_rate: z.unknown(),
  ownership_status: z.enum(['owned', 'leased', 'rented']),
  qr_tag_id: z.string().nullish(),
  condition_documentation: z.string().nullish(),
  normal_department: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateEquipmentSchema = z.object({
  equipment_id: z.string(),
  description: z.string(),
  make_model_year: z.string().nullish(),
  vin_serial: z.string().nullish(),
  fema_cost_code: z.string(),
  fema_hourly_rate: z.unknown(),
  ownership_status: z.enum(['owned', 'leased', 'rented']),
  qr_tag_id: z.string().nullish(),
  condition_documentation: z.string().nullish(),
  normal_department: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Equipment = z.infer<typeof EquipmentSchema>;
export type CreateEquipment = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipment = z.infer<typeof UpdateEquipmentSchema>;
