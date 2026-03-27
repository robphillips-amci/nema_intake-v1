import type { CreateVolunteer } from '../../api/schemas/Volunteer';

export function createVolunteerData(overrides?: Partial<CreateVolunteer>): CreateVolunteer {
  return {
  volunteer_number: 'test-volunteer_number',
  volunteer_type: 'foster_grandparent_program',
  application_date: new Date().toISOString().split('T')[0],
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date().toISOString().split('T')[0],
  status: 'applied',
  background_check_status: 'not_started',
  background_check_date: new Date().toISOString().split('T')[0],
  background_check_expiration: new Date().toISOString().split('T')[0],
  skills_interests: null,
  availability: null,
  placements: null,
  training_completed: null,
  required_training_complete: false,
  hours_summary: null,
  stipend_eligible: false,
  stipend_amount_monthly: null,
  hourly_wage: null,
  recognition_awards: null,
  exit_reason: 'program_completed',
  exit_notes: 'test-exit_notes',
    ...overrides
  };
}

export function createVolunteerList(count: number, overrides?: Partial<CreateVolunteer>): CreateVolunteer[] {
  return Array.from({ length: count }, (_, i) =>
    createVolunteerData({ ...overrides })
  );
}
