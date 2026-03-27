import type { CreateEligibilityDetermination } from '../../api/schemas/EligibilityDetermination';

export function createEligibilityDeterminationData(overrides?: Partial<CreateEligibilityDetermination>): CreateEligibilityDetermination {
  return {
  determination_number: 'test-determination_number',
  household_id: null,
  person_id: null,
  program_id: null,
  application_id: null,
  determination_date: null,
  status: 'eligible',
  determination_method: 'automated',
  determined_by: null,
  rule_results: null,
  rules_passed: 0,
  rules_failed: 0,
  rules_total: 0,
  eligibility_reasons: null,
  categorical_basis: 'snap_recipient',
  income_data_snapshot: null,
  household_data_snapshot: null,
  person_data_snapshot: null,
  fpl_used: null,
  income_as_fpl_percent: null,
  effective_date: new Date().toISOString().split('T')[0],
  expiration_date: new Date().toISOString().split('T')[0],
  override_reason: 'test-override_reason',
  notes: 'test-notes',
    ...overrides
  };
}

export function createEligibilityDeterminationList(count: number, overrides?: Partial<CreateEligibilityDetermination>): CreateEligibilityDetermination[] {
  return Array.from({ length: count }, (_, i) =>
    createEligibilityDeterminationData({ ...overrides })
  );
}
