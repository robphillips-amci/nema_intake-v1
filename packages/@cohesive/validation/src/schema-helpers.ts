import { z } from 'zod';

export const uuidSchema = z.string().uuid();
export const dateTimeSchema = z.coerce.date();
export const emailSchema = z.string().email();
export const urlSchema = z.string().url();

export const baseEntitySchema = z.object({
  id: uuidSchema,
  created_at: dateTimeSchema,
  updated_at: dateTimeSchema,
  version: z.number().int().positive(),
});

export const auditableEntitySchema = baseEntitySchema.extend({
  created_by: uuidSchema,
  updated_by: uuidSchema,
});

export const softDeletableEntitySchema = baseEntitySchema.extend({
  deleted_at: dateTimeSchema.nullable(),
});
