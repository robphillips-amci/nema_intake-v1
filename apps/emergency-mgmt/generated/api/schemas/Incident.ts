import { z } from 'zod';

// Full schema with all database fields
export const IncidentSchema = z.object({
  title: z.string(),
  description: z.string().nullish(),
  severity: z.enum(['low', 'medium', 'critical']),
  location: z.string().nullish(),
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
  escalated_to: z.union([z.null(), z.string().uuid()]).optional(),
  escalated_at: z.union([z.null(), z.coerce.date()]).optional(),
  escalation_reason: z.union([z.null(), z.string()]).optional(),
  sla_target_at: z.coerce.date().nullish(),
  sla_breached_at: z.coerce.date().nullish()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateIncidentSchema = z.object({
  title: z.string(),
  description: z.string().nullish(),
  severity: z.enum(['low', 'medium', 'critical']),
  location: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateIncidentSchema = z.object({
  title: z.string(),
  description: z.string().nullish(),
  severity: z.enum(['low', 'medium', 'critical']),
  location: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  assigned_to: z.union([z.null(), z.string().uuid()]).optional(),
  assigned_at: z.union([z.null(), z.coerce.date()]).optional(),
  assigned_by: z.union([z.null(), z.string().uuid()]).optional(),
  escalated_to: z.union([z.null(), z.string().uuid()]).optional(),
  escalated_at: z.union([z.null(), z.coerce.date()]).optional(),
  escalation_reason: z.union([z.null(), z.string()]).optional(),
  sla_target_at: z.coerce.date().nullish(),
  sla_breached_at: z.coerce.date().nullish(),
  version: z.number().int().optional()
}).partial();

export type Incident = z.infer<typeof IncidentSchema>;
export type CreateIncident = z.infer<typeof CreateIncidentSchema>;
export type UpdateIncident = z.infer<typeof UpdateIncidentSchema>;
