import type { CreateIntakeApplication } from '../../api/schemas/IntakeApplication';

export function createIntakeApplicationData(overrides?: Partial<CreateIntakeApplication>): CreateIntakeApplication {
  return {
  disaster_event_id: null,
  survivor_household_id: null,
  application_number: 'test-application_number',
  verification_code: 'test-verification_code',
  phone_number: 'test-phone_number',
  current_section: 'contact',
  current_step: 0,
  completed_sections: null,
  answers: null,
  started_at: null,
  last_saved_at: null,
  submitted_at: null,
  submission_ip: 'test-submission_ip',
  device_type: 'mobile',
  language_used: 'english',
  assisted_by: 'test-assisted_by',
  status: 'in_progress',
    ...overrides
  };
}

export function createIntakeApplicationList(count: number, overrides?: Partial<CreateIntakeApplication>): CreateIntakeApplication[] {
  return Array.from({ length: count }, (_, i) =>
    createIntakeApplicationData({ ...overrides })
  );
}
