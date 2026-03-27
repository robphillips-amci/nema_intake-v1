import type { CreateEnrollment } from '../../api/schemas/Enrollment';

export function createEnrollmentData(overrides?: Partial<CreateEnrollment>): CreateEnrollment {
  return {
  enrollment_number: 'test-enrollment_number',
  program_type: 'head_start',
  program_year: 'test-program_year',
  funding_source: 'federal_head_start',
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date().toISOString().split('T')[0],
  planned_end_date: new Date().toISOString().split('T')[0],
  status: 'waitlisted',
  waitlist_date: new Date().toISOString().split('T')[0],
  waitlist_rank: 0,
  enrollment_reason: 'test-enrollment_reason',
  exit_reason: 'program_completed',
  exit_reason_detail: 'test-exit_reason_detail',
  milestones: null,
  recertification_due_date: new Date().toISOString().split('T')[0],
  recertification_status: 'current',
    ...overrides
  };
}

export function createEnrollmentList(count: number, overrides?: Partial<CreateEnrollment>): CreateEnrollment[] {
  return Array.from({ length: count }, (_, i) =>
    createEnrollmentData({ ...overrides })
  );
}
