import type { CreatePolicy } from '../../api/schemas/Policy';

export function createPolicyData(overrides?: Partial<CreatePolicy>): CreatePolicy {
  return {
  policy_type: 'pay',
  policy_name: 'test-policy_name',
  effective_date: new Date().toISOString().split('T')[0],
  policy_document: 'test-policy_document',
  overtime_trigger_daily: null,
  overtime_trigger_weekly: null,
  hazard_pay_criteria: 'test-hazard_pay_criteria',
  callback_pay_criteria: 'test-callback_pay_criteria',
  micropurchase_threshold: null,
  simplified_acquisition_threshold: null,
  has_contingency_clause: false,
  uniformly_applied: false,
  ai_validation_results: null,
    ...overrides
  };
}

export function createPolicyList(count: number, overrides?: Partial<CreatePolicy>): CreatePolicy[] {
  return Array.from({ length: count }, (_, i) =>
    createPolicyData({ ...overrides })
  );
}
