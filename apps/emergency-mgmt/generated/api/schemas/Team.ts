import { z } from 'zod';

// Full schema with all database fields
export const TeamSchema = z.object({
  name: z.string(),
  type: z.enum(['fire', 'medical', 'rescue', 'hazmat', 'command']),
  leader_ref: z.union([z.null(), z.string().uuid()]).optional(),
  member_count: z.number().int().nullish(),
  location_ref: z.union([z.null(), z.string().uuid()]).optional(),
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
export const CreateTeamSchema = z.object({
  name: z.string(),
  type: z.enum(['fire', 'medical', 'rescue', 'hazmat', 'command']),
  leader_ref: z.union([z.null(), z.string().uuid()]).optional(),
  member_count: z.number().int().nullish(),
  location_ref: z.union([z.null(), z.string().uuid()]).optional(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateTeamSchema = z.object({
  name: z.string(),
  type: z.enum(['fire', 'medical', 'rescue', 'hazmat', 'command']),
  leader_ref: z.union([z.null(), z.string().uuid()]).optional(),
  member_count: z.number().int().nullish(),
  location_ref: z.union([z.null(), z.string().uuid()]).optional(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  assigned_to: z.union([z.null(), z.string().uuid()]).optional(),
  assigned_at: z.union([z.null(), z.coerce.date()]).optional(),
  assigned_by: z.union([z.null(), z.string().uuid()]).optional(),
  version: z.number().int().optional()
}).partial();

export type Team = z.infer<typeof TeamSchema>;
export type CreateTeam = z.infer<typeof CreateTeamSchema>;
export type UpdateTeam = z.infer<typeof UpdateTeamSchema>;
