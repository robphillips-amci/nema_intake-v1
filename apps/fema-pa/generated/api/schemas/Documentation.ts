import { z } from 'zod';

// Full schema with all database fields
export const DocumentationSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  document_type: z.enum(['invoice', 'payroll', 'timesheets', 'photos', 'contracts', 'force_account', 'insurance_policy', 'procurement', 'other']),
  file_name: z.string(),
  file_reference: z.string(),
  upload_date: z.coerce.date().nullish(),
  uploaded_by: z.string(),
  description: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateDocumentationSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  document_type: z.enum(['invoice', 'payroll', 'timesheets', 'photos', 'contracts', 'force_account', 'insurance_policy', 'procurement', 'other']),
  file_name: z.string(),
  file_reference: z.string(),
  upload_date: z.string().date().nullish(),
  uploaded_by: z.string(),
  description: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateDocumentationSchema = z.object({
  project_worksheet_id: z.string().uuid(),
  document_type: z.enum(['invoice', 'payroll', 'timesheets', 'photos', 'contracts', 'force_account', 'insurance_policy', 'procurement', 'other']),
  file_name: z.string(),
  file_reference: z.string(),
  upload_date: z.string().date().nullish(),
  uploaded_by: z.string(),
  description: z.string().nullish(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  version: z.number().int().optional()
}).partial();

export type Documentation = z.infer<typeof DocumentationSchema>;
export type CreateDocumentation = z.infer<typeof CreateDocumentationSchema>;
export type UpdateDocumentation = z.infer<typeof UpdateDocumentationSchema>;
