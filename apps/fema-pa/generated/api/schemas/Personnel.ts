import { z } from 'zod';

// Full schema with all database fields
export const PersonnelSchema = z.object({
  employee_id: z.string(),
  full_name: z.string(),
  job_title: z.string(),
  department: z.string(),
  hourly_rate: z.unknown().nullish(),
  salary_annual: z.unknown().nullish(),
  budget_status: z.enum(['budgeted', 'unbudgeted']),
  employment_type: z.enum(['permanent', 'temporary', 'seasonal', 'contract']),
  normal_work_schedule: z.unknown().nullish(),
  fringe_rate_regular: z.unknown(),
  fringe_rate_overtime: z.unknown(),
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
export const CreatePersonnelSchema = z.object({
  employee_id: z.string(),
  full_name: z.string(),
  job_title: z.string(),
  department: z.string(),
  hourly_rate: z.unknown().nullish(),
  salary_annual: z.unknown().nullish(),
  budget_status: z.enum(['budgeted', 'unbudgeted']),
  employment_type: z.enum(['permanent', 'temporary', 'seasonal', 'contract']),
  normal_work_schedule: z.unknown().nullish(),
  fringe_rate_regular: z.unknown(),
  fringe_rate_overtime: z.unknown(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdatePersonnelSchema = z.object({
  employee_id: z.string(),
  full_name: z.string(),
  job_title: z.string(),
  department: z.string(),
  hourly_rate: z.unknown().nullish(),
  salary_annual: z.unknown().nullish(),
  budget_status: z.enum(['budgeted', 'unbudgeted']),
  employment_type: z.enum(['permanent', 'temporary', 'seasonal', 'contract']),
  normal_work_schedule: z.unknown().nullish(),
  fringe_rate_regular: z.unknown(),
  fringe_rate_overtime: z.unknown(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Personnel = z.infer<typeof PersonnelSchema>;
export type CreatePersonnel = z.infer<typeof CreatePersonnelSchema>;
export type UpdatePersonnel = z.infer<typeof UpdatePersonnelSchema>;
