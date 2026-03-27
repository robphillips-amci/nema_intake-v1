import type { CreateProgram } from '../../api/schemas/Program';

export function createProgramData(overrides?: Partial<CreateProgram>): CreateProgram {
  return {
  program_code: 'test-program_code',
  name: 'test-name',
  description: 'test-description',
  program_type: 'fema_ihp_housing',
  category: 'housing',
  administering_agency: 'test-administering_agency',
  is_federal: false,
  requires_fema_registration: false,
  external_application_url: 'test-external_application_url',
  external_application_instructions: 'test-external_application_instructions',
  can_apply_internally: false,
  eligibility_summary: 'test-eligibility_summary',
  applies_to: 'household',
  assistance_type: 'cash_grant',
  max_benefit_amount: null,
  requires_citizenship: false,
  income_limit_fpl_percent: 0,
  dob_category: 'fema_ihp',
  priority_order: 0,
  is_active: false,
  status: 'active',
    ...overrides
  };
}

export function createProgramList(count: number, overrides?: Partial<CreateProgram>): CreateProgram[] {
  return Array.from({ length: count }, (_, i) =>
    createProgramData({ ...overrides })
  );
}
