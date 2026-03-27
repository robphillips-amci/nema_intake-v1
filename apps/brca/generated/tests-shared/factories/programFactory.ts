import type { CreateProgram } from '../../api/schemas/Program';

export function createProgramData(overrides?: Partial<CreateProgram>): CreateProgram {
  return {
  program_code: 'test-program_code',
  name: 'test-name',
  description: 'test-description',
  program_type: 'head_start',
  category: 'early_childhood',
  eligibility_summary: 'test-eligibility_summary',
  applies_to: 'household',
  person_role_filter: null,
  funding_source: 'federal_head_start',
  application_period: 'year_round',
  application_open_date: new Date().toISOString().split('T')[0],
  application_close_date: new Date().toISOString().split('T')[0],
  max_enrollment: 0,
  current_enrollment: 0,
  waitlist_enabled: false,
  required_documents: null,
  income_limit_fpl_percent: 0,
  categorical_eligibility: null,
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
