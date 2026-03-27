import { z } from 'zod';

// Full schema with all database fields
export const DocumentVersionSchema = z.object({
  document_ref: z.string().uuid(),
  version_number: z.number().int(),
  content: z.string(),
  change_summary: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateDocumentVersionSchema = z.object({
  document_ref: z.string().uuid(),
  version_number: z.number().int(),
  content: z.string(),
  change_summary: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateDocumentVersionSchema = z.object({
  document_ref: z.string().uuid(),
  version_number: z.number().int(),
  content: z.string(),
  change_summary: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  version: z.number().int().optional()
}).partial();

export type DocumentVersion = z.infer<typeof DocumentVersionSchema>;
export type CreateDocumentVersion = z.infer<typeof CreateDocumentVersionSchema>;
export type UpdateDocumentVersion = z.infer<typeof UpdateDocumentVersionSchema>;
