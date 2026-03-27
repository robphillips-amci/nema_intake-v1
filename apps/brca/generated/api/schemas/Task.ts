import { z } from 'zod';

// Full schema with all database fields
export const TaskSchema = z.object({
  task_number: z.string(),
  subject: z.string(),
  description: z.string().nullish(),
  task_type: z.enum(['follow_up', 'documentation', 'recertification', 'inspection', 'home_visit', 'appointment_scheduling', 'approval_required', 'deadline_approaching', 'system_generated', 'manual']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  status: z.enum(['pending', 'in_progress', 'waiting', 'completed', 'cancelled']),
  created_date: z.coerce.date(),
  created_by: z.string(),
  due_date: z.coerce.date().nullish(),
  days_until_due: z.number().int().nullish(),
  overdue: z.boolean().nullish(),
  completed_date: z.coerce.date().nullish(),
  completed_by: z.string().nullish(),
  completion_notes: z.string().nullish(),
  waiting_reason: z.string().nullish(),
  escalated: z.boolean().nullish(),
  escalated_to: z.string().nullish(),
  escalation_date: z.coerce.date().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateTaskSchema = z.object({
  task_number: z.string(),
  subject: z.string(),
  description: z.string().nullish(),
  task_type: z.enum(['follow_up', 'documentation', 'recertification', 'inspection', 'home_visit', 'appointment_scheduling', 'approval_required', 'deadline_approaching', 'system_generated', 'manual']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  status: z.enum(['pending', 'in_progress', 'waiting', 'completed', 'cancelled']),
  created_date: z.string().datetime(),
  created_by: z.string(),
  due_date: z.string().date().nullish(),
  days_until_due: z.number().int().nullish(),
  overdue: z.boolean().nullish(),
  completed_date: z.string().datetime().nullish(),
  completed_by: z.string().nullish(),
  completion_notes: z.string().nullish(),
  waiting_reason: z.string().nullish(),
  escalated: z.boolean().nullish(),
  escalated_to: z.string().nullish(),
  escalation_date: z.string().datetime().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateTaskSchema = z.object({
  task_number: z.string(),
  subject: z.string(),
  description: z.string().nullish(),
  task_type: z.enum(['follow_up', 'documentation', 'recertification', 'inspection', 'home_visit', 'appointment_scheduling', 'approval_required', 'deadline_approaching', 'system_generated', 'manual']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  status: z.enum(['pending', 'in_progress', 'waiting', 'completed', 'cancelled']),
  created_date: z.string().datetime(),
  created_by: z.string(),
  due_date: z.string().date().nullish(),
  days_until_due: z.number().int().nullish(),
  overdue: z.boolean().nullish(),
  completed_date: z.string().datetime().nullish(),
  completed_by: z.string().nullish(),
  completion_notes: z.string().nullish(),
  waiting_reason: z.string().nullish(),
  escalated: z.boolean().nullish(),
  escalated_to: z.string().nullish(),
  escalation_date: z.string().datetime().nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Task = z.infer<typeof TaskSchema>;
export type CreateTask = z.infer<typeof CreateTaskSchema>;
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;
