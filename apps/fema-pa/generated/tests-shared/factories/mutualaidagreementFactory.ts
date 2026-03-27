import type { CreateMutualAidAgreement } from '../../api/schemas/MutualAidAgreement';

export function createMutualAidAgreementData(overrides?: Partial<CreateMutualAidAgreement>): CreateMutualAidAgreement {
  return {
  agreement_type: 'emac',
  agreement_name: 'test-agreement_name',
  parties: null,
  effective_date: new Date().toISOString().split('T')[0],
  expiration_date: new Date().toISOString().split('T')[0],
  agreement_document: 'test-agreement_document',
  cost_reimbursement_terms: 'test-cost_reimbursement_terms',
  resource_types_covered: null,
  notification_requirements: 'test-notification_requirements',
  insurance_liability_terms: 'test-insurance_liability_terms',
  primary_contact_name: 'test-primary_contact_name',
  primary_contact_email: 'test-primary_contact_email',
  primary_contact_phone: 'test-primary_contact_phone',
    ...overrides
  };
}

export function createMutualAidAgreementList(count: number, overrides?: Partial<CreateMutualAidAgreement>): CreateMutualAidAgreement[] {
  return Array.from({ length: count }, (_, i) =>
    createMutualAidAgreementData({ ...overrides })
  );
}
