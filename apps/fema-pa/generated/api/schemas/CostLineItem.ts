import { z } from 'zod';

// Full schema with all database fields
export const CostLineItemSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  cost_type: z.enum(['labor', 'equipment', 'materials', 'contract', 'other']),
  description: z.string(),
  quantity: z.unknown(),
  unit: z.string(),
  unit_cost: z.unknown(),
  total_cost: z.unknown().nullish(),
  personnel_id: z.union([z.null(), z.string().uuid()]).optional(),
  equipment_id: z.union([z.null(), z.string().uuid()]).optional(),
  date_of_work: z.coerce.date(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateCostLineItemSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  cost_type: z.enum(['labor', 'equipment', 'materials', 'contract', 'other']),
  description: z.string(),
  quantity: z.unknown(),
  unit: z.string(),
  unit_cost: z.unknown(),
  total_cost: z.unknown().nullish(),
  personnel_id: z.union([z.null(), z.string().uuid()]).optional(),
  equipment_id: z.union([z.null(), z.string().uuid()]).optional(),
  date_of_work: z.string().date(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateCostLineItemSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  cost_type: z.enum(['labor', 'equipment', 'materials', 'contract', 'other']),
  description: z.string(),
  quantity: z.unknown(),
  unit: z.string(),
  unit_cost: z.unknown(),
  total_cost: z.unknown().nullish(),
  personnel_id: z.union([z.null(), z.string().uuid()]).optional(),
  equipment_id: z.union([z.null(), z.string().uuid()]).optional(),
  date_of_work: z.string().date(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  version: z.number().int().optional()
}).partial();

export type CostLineItem = z.infer<typeof CostLineItemSchema>;
export type CreateCostLineItem = z.infer<typeof CreateCostLineItemSchema>;
export type UpdateCostLineItem = z.infer<typeof UpdateCostLineItemSchema>;
