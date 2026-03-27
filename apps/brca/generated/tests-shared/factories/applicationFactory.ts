import type { CreateApplication } from '../../api/schemas/Application';

export function createApplicationData(overrides?: Partial<CreateApplication>): CreateApplication {
  return {
  application_number: 'test-application_number',
  application_date: new Date().toISOString().split('T')[0],
  application_method: 'in_person',
  programs_requested: null,
  priority_score: 0,
  homeless_points: 0,
  foster_child_points: 0,
  working_parent_points: 0,
  over_income_points: 0,
  referral_source: 'test-referral_source',
  status: 'draft',
  submission_complete: false,
  reviewed_by: 'test-reviewed_by',
  reviewed_date: new Date().toISOString().split('T')[0],
  determination_date: new Date().toISOString().split('T')[0],
  determination_letter_sent: false,
  determination_letter_sent_date: new Date().toISOString().split('T')[0],
  notes: 'test-notes',
    ...overrides
  };
}

export function createApplicationList(count: number, overrides?: Partial<CreateApplication>): CreateApplication[] {
  return Array.from({ length: count }, (_, i) =>
    createApplicationData({ ...overrides })
  );
}
