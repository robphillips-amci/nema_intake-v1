import { z } from 'zod';

// Full schema with all database fields
export const SpecialConsiderationSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  consideration_type: z.enum(['insurance', 'floodplain', 'historic_property', 'environmental', 'procurement']),
  status: z.enum(['flagged', 'under_review', 'cleared', 'requires_action']),
  description: z.string(),
  required_action: z.string().nullish(),
  auto_generated: z.boolean().nullish(),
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
export const CreateSpecialConsiderationSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  consideration_type: z.enum(['insurance', 'floodplain', 'historic_property', 'environmental', 'procurement']),
  status: z.enum(['flagged', 'under_review', 'cleared', 'requires_action']),
  description: z.string(),
  required_action: z.string().nullish(),
  auto_generated: z.boolean().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateSpecialConsiderationSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  consideration_type: z.enum(['insurance', 'floodplain', 'historic_property', 'environmental', 'procurement']),
  status: z.enum(['flagged', 'under_review', 'cleared', 'requires_action']),
  description: z.string(),
  required_action: z.string().nullish(),
  auto_generated: z.boolean().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type SpecialConsideration = z.infer<typeof SpecialConsiderationSchema>;
export type CreateSpecialConsideration = z.infer<typeof CreateSpecialConsiderationSchema>;
export type UpdateSpecialConsideration = z.infer<typeof UpdateSpecialConsiderationSchema>;
