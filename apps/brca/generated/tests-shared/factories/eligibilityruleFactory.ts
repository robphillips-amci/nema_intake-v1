import type { CreateEligibilityRule } from '../../api/schemas/EligibilityRule';

export function createEligibilityRuleData(overrides?: Partial<CreateEligibilityRule>): CreateEligibilityRule {
  return {
  rule_code: 'test-rule_code',
  name: 'test-name',
  description: 'test-description',
  program_id: null,
  rule_type: 'income_fpl_percent',
  applies_to: 'household',
  field_path: 'test-field_path',
  operator: 'equals',
  value: 'test-value',
  value_min: 'test-value_min',
  value_max: 'test-value_max',
  values: null,
  rule_logic: 'must_pass',
  failure_message: 'test-failure_message',
  success_message: 'test-success_message',
  priority_order: 0,
  is_active: false,
  effective_date: new Date().toISOString().split('T')[0],
  expiration_date: new Date().toISOString().split('T')[0],
    ...overrides
  };
}

export function createEligibilityRuleList(count: number, overrides?: Partial<CreateEligibilityRule>): CreateEligibilityRule[] {
  return Array.from({ length: count }, (_, i) =>
    createEligibilityRuleData({ ...overrides })
  );
}
