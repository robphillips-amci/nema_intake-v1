import { z } from 'zod';

// Full schema with all database fields
export const IncidentUpdateSchema = z.object({
  incident_ref: z.string().uuid(),
  update_text: z.string(),
  update_type: z.enum(['status_change', 'note', 'action_taken', 'resource_deployed']),
  visibility: z.enum(['internal', 'public']),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateIncidentUpdateSchema = z.object({
  incident_ref: z.string().uuid(),
  update_text: z.string(),
  update_type: z.enum(['status_change', 'note', 'action_taken', 'resource_deployed']),
  visibility: z.enum(['internal', 'public']),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateIncidentUpdateSchema = z.object({
  incident_ref: z.string().uuid(),
  update_text: z.string(),
  update_type: z.enum(['status_change', 'note', 'action_taken', 'resource_deployed']),
  visibility: z.enum(['internal', 'public']),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  version: z.number().int().optional()
}).partial();

export type IncidentUpdate = z.infer<typeof IncidentUpdateSchema>;
export type CreateIncidentUpdate = z.infer<typeof CreateIncidentUpdateSchema>;
export type UpdateIncidentUpdate = z.infer<typeof UpdateIncidentUpdateSchema>;
