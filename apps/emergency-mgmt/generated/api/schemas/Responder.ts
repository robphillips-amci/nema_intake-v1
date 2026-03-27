import { z } from 'zod';

// Full schema with all database fields
export const ResponderSchema = z.object({
  user_id: z.unknown(),
  certifications: z.array(z.string()).nullish(),
  specialties: z.array(z.string()).nullish(),
  availability_status: z.enum(['available', 'on_duty', 'off_duty', 'unavailable']),
  contact_number: z.string().nullish(),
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
export const CreateResponderSchema = z.object({
  user_id: z.unknown(),
  certifications: z.array(z.string()).nullish(),
  specialties: z.array(z.string()).nullish(),
  availability_status: z.enum(['available', 'on_duty', 'off_duty', 'unavailable']),
  contact_number: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateResponderSchema = z.object({
  user_id: z.unknown(),
  certifications: z.array(z.string()).nullish(),
  specialties: z.array(z.string()).nullish(),
  availability_status: z.enum(['available', 'on_duty', 'off_duty', 'unavailable']),
  contact_number: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Responder = z.infer<typeof ResponderSchema>;
export type CreateResponder = z.infer<typeof CreateResponderSchema>;
export type UpdateResponder = z.infer<typeof UpdateResponderSchema>;
