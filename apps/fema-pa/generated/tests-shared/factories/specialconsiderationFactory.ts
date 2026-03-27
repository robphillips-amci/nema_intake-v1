import type { CreateSpecialConsideration } from '../../api/schemas/SpecialConsideration';

export function createSpecialConsiderationData(overrides?: Partial<CreateSpecialConsideration>): CreateSpecialConsideration {
  return {
  project_worksheet_id: null,
  consideration_type: 'insurance',
  status: 'flagged',
  description: 'test-description',
  required_action: 'test-required_action',
  auto_generated: false,
    ...overrides
  };
}

export function createSpecialConsiderationList(count: number, overrides?: Partial<CreateSpecialConsideration>): CreateSpecialConsideration[] {
  return Array.from({ length: count }, (_, i) =>
    createSpecialConsiderationData({ ...overrides })
  );
}
