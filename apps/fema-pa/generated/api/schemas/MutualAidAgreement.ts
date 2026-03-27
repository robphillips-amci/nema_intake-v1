import { z } from 'zod';

// Full schema with all database fields
export const MutualAidAgreementSchema = z.object({
  agreement_type: z.enum(['emac', 'state_compact', 'regional', 'local']),
  agreement_name: z.string(),
  parties: z.array(z.string()),
  effective_date: z.coerce.date(),
  expiration_date: z.coerce.date().nullish(),
  agreement_document: z.string(),
  cost_reimbursement_terms: z.string().nullish(),
  resource_types_covered: z.array(z.string()).nullish(),
  notification_requirements: z.string().nullish(),
  insurance_liability_terms: z.string().nullish(),
  primary_contact_name: z.string(),
  primary_contact_email: z.string(),
  primary_contact_phone: z.string(),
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
export const CreateMutualAidAgreementSchema = z.object({
  agreement_type: z.enum(['emac', 'state_compact', 'regional', 'local']),
  agreement_name: z.string(),
  parties: z.array(z.string()),
  effective_date: z.string().date(),
  expiration_date: z.string().date().nullish(),
  agreement_document: z.string(),
  cost_reimbursement_terms: z.string().nullish(),
  resource_types_covered: z.array(z.string()).nullish(),
  notification_requirements: z.string().nullish(),
  insurance_liability_terms: z.string().nullish(),
  primary_contact_name: z.string(),
  primary_contact_email: z.string(),
  primary_contact_phone: z.string(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateMutualAidAgreementSchema = z.object({
  agreement_type: z.enum(['emac', 'state_compact', 'regional', 'local']),
  agreement_name: z.string(),
  parties: z.array(z.string()),
  effective_date: z.string().date(),
  expiration_date: z.string().date().nullish(),
  agreement_document: z.string(),
  cost_reimbursement_terms: z.string().nullish(),
  resource_types_covered: z.array(z.string()).nullish(),
  notification_requirements: z.string().nullish(),
  insurance_liability_terms: z.string().nullish(),
  primary_contact_name: z.string(),
  primary_contact_email: z.string(),
  primary_contact_phone: z.string(),
  created_by: z.union([z.null(), z.string().uuid()]).optional(),
  updated_by: z.union([z.null(), z.string().uuid()]).optional(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type MutualAidAgreement = z.infer<typeof MutualAidAgreementSchema>;
export type CreateMutualAidAgreement = z.infer<typeof CreateMutualAidAgreementSchema>;
export type UpdateMutualAidAgreement = z.infer<typeof UpdateMutualAidAgreementSchema>;
