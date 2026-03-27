import type { CreateEligibilityDetermination } from '../../api/schemas/EligibilityDetermination';

export function createEligibilityDeterminationData(overrides?: Partial<CreateEligibilityDetermination>): CreateEligibilityDetermination {
  return {
  disaster_event_id: null,
  survivor_household_id: null,
  survivor_id: null,
  program_id: null,
  intake_application_id: null,
  determination_number: 'test-determination_number',
  status: 'eligible',
  determination_method: 'automated',
  categorical_basis: 'test-categorical_basis',
  income_as_fpl_percent: null,
  rule_results: null,
  eligibility_reasons: null,
  estimated_benefit_amount: null,
  dob_offset_amount: null,
  net_benefit_amount: null,
  determined_at: null,
  determined_by: 'test-determined_by',
  override_reason: 'test-override_reason',
  expiration_date: new Date().toISOString().split('T')[0],
  next_steps: 'test-next_steps',
    ...overrides
  };
}

export function createEligibilityDeterminationList(count: number, overrides?: Partial<CreateEligibilityDetermination>): CreateEligibilityDetermination[] {
  return Array.from({ length: count }, (_, i) =>
    createEligibilityDeterminationData({ ...overrides })
  );
}
