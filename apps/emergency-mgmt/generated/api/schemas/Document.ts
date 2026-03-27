import { z } from 'zod';

// Full schema with all database fields
export const DocumentSchema = z.object({
  title: z.string(),
  content: z.string(),
  document_type: z.enum(['plan', 'procedure', 'report', 'training']),
  current_version: z.number().int().nullish(),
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
export const CreateDocumentSchema = z.object({
  title: z.string(),
  content: z.string(),
  document_type: z.enum(['plan', 'procedure', 'report', 'training']),
  current_version: z.number().int().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateDocumentSchema = z.object({
  title: z.string(),
  content: z.string(),
  document_type: z.enum(['plan', 'procedure', 'report', 'training']),
  current_version: z.number().int().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Document = z.infer<typeof DocumentSchema>;
export type CreateDocument = z.infer<typeof CreateDocumentSchema>;
export type UpdateDocument = z.infer<typeof UpdateDocumentSchema>;
