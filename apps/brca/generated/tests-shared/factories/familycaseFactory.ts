import type { CreateFamilyCase } from '../../api/schemas/FamilyCase';

export function createFamilyCaseData(overrides?: Partial<CreateFamilyCase>): CreateFamilyCase {
  return {
  case_number: 'test-case_number',
  case_type: 'comprehensive_case_management',
  open_date: new Date().toISOString().split('T')[0],
  close_date: new Date().toISOString().split('T')[0],
  status: 'intake',
  presenting_needs: null,
  initial_assessment_date: new Date().toISOString().split('T')[0],
  initial_assessment_notes: 'test-initial_assessment_notes',
  family_strengths: 'test-family_strengths',
  barriers: null,
  goals: null,
  baseline_snapshot: null,
  outcomes_achieved: null,
  last_contact_date: new Date().toISOString().split('T')[0],
  contact_frequency: 'weekly',
  next_scheduled_contact: new Date().toISOString().split('T')[0],
  closure_reason: 'goals_achieved',
  closure_notes: 'test-closure_notes',
  follow_up_date: new Date().toISOString().split('T')[0],
    ...overrides
  };
}

export function createFamilyCaseList(count: number, overrides?: Partial<CreateFamilyCase>): CreateFamilyCase[] {
  return Array.from({ length: count }, (_, i) =>
    createFamilyCaseData({ ...overrides })
  );
}
