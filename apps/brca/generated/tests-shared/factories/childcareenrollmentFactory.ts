import type { CreateChildcareEnrollment } from '../../api/schemas/ChildcareEnrollment';

export function createChildcareEnrollmentData(overrides?: Partial<CreateChildcareEnrollment>): CreateChildcareEnrollment {
  return {
  child_id: 'test-child_id',
  program_specific_type: 'head_start',
  funded_slot_type: 'head_start_100',
  classroom_id: 'test-classroom_id',
  classroom_name: 'test-classroom_name',
  primary_teacher: 'test-primary_teacher',
  schedule: null,
  transportation: null,
  authorized_pickups: null,
  special_needs: null,
  allergies: null,
  dietary_restrictions: null,
  health_requirements_met: null,
  consents: null,
  parent_engagement: null,
  child_outcomes: null,
  attendance_summary: null,
  meals_summary: null,
  tuition_amount_monthly: null,
  tuition_payment_status: 'not_applicable',
    ...overrides
  };
}

export function createChildcareEnrollmentList(count: number, overrides?: Partial<CreateChildcareEnrollment>): CreateChildcareEnrollment[] {
  return Array.from({ length: count }, (_, i) =>
    createChildcareEnrollmentData({ ...overrides })
  );
}
