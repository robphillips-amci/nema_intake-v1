import type { CreateEligibilityRule } from '../../api/schemas/EligibilityRule';

export function createEligibilityRuleData(overrides?: Partial<CreateEligibilityRule>): CreateEligibilityRule {
  return {
  program_id: null,
  rule_code: 'test-rule_code',
  name: 'test-name',
  description: 'test-description',
  applies_to: 'household',
  field_path: 'test-field_path',
  operator: 'test-operator',
  value: 'test-value',
  value_min: 'test-value_min',
  value_max: 'test-value_max',
  values: null,
  rule_logic: 'test-rule_logic',
  priority_order: 0,
  failure_message: 'test-failure_message',
  success_message: 'test-success_message',
  is_active: false,
    ...overrides
  };
}

export function createEligibilityRuleList(count: number, overrides?: Partial<CreateEligibilityRule>): CreateEligibilityRule[] {
  return Array.from({ length: count }, (_, i) =>
    createEligibilityRuleData({ ...overrides })
  );
}
