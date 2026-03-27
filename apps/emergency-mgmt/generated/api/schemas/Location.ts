import { z } from 'zod';

// Full schema with all database fields
export const LocationSchema = z.object({
  name: z.string(),
  address: z.string().nullish(),
  coordinates: z.unknown().nullish(),
  capacity: z.number().int().nullish(),
  type: z.enum(['shelter', 'hospital', 'fire_station', 'police_station', 'command_center']),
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
export const CreateLocationSchema = z.object({
  name: z.string(),
  address: z.string().nullish(),
  coordinates: z.unknown().nullish(),
  capacity: z.number().int().nullish(),
  type: z.enum(['shelter', 'hospital', 'fire_station', 'police_station', 'command_center']),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateLocationSchema = z.object({
  name: z.string(),
  address: z.string().nullish(),
  coordinates: z.unknown().nullish(),
  capacity: z.number().int().nullish(),
  type: z.enum(['shelter', 'hospital', 'fire_station', 'police_station', 'command_center']),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Location = z.infer<typeof LocationSchema>;
export type CreateLocation = z.infer<typeof CreateLocationSchema>;
export type UpdateLocation = z.infer<typeof UpdateLocationSchema>;
