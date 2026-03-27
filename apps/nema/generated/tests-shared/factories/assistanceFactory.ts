import type { CreateAssistance } from '../../api/schemas/Assistance';

export function createAssistanceData(overrides?: Partial<CreateAssistance>): CreateAssistance {
  return {
  disaster_event_id: null,
  survivor_household_id: null,
  program_id: null,
  eligibility_determination_id: null,
  assistance_number: 'test-assistance_number',
  external_reference: 'test-external_reference',
  status: 'referred',
  assistance_type: 'housing_repair',
  amount_approved: null,
  amount_received: null,
  approval_date: new Date().toISOString().split('T')[0],
  received_date: new Date().toISOString().split('T')[0],
  denial_reason: 'test-denial_reason',
  dob_category: 'fema_ihp',
  dob_purpose: 'housing',
  is_loan: false,
  loan_terms: null,
  notes: 'test-notes',
  source: 'self_reported',
  verified: false,
  verified_by: 'test-verified_by',
  verified_date: new Date().toISOString().split('T')[0],
    ...overrides
  };
}

export function createAssistanceList(count: number, overrides?: Partial<CreateAssistance>): CreateAssistance[] {
  return Array.from({ length: count }, (_, i) =>
    createAssistanceData({ ...overrides })
  );
}
