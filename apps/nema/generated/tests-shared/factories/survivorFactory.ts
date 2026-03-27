import type { CreateSurvivor } from '../../api/schemas/Survivor';

export function createSurvivorData(overrides?: Partial<CreateSurvivor>): CreateSurvivor {
  return {
  disaster_event_id: null,
  survivor_household_id: null,
  first_name: 'test-first_name',
  middle_name: 'test-middle_name',
  last_name: 'test-last_name',
  date_of_birth: new Date().toISOString().split('T')[0],
  ssn_last4: 'test-ssn_last4',
  has_full_ssn: false,
  citizenship_status: 'us_citizen',
  phone_primary: 'test-phone_primary',
  phone_secondary: 'test-phone_secondary',
  email: 'test-email',
  preferred_contact: 'phone',
  preferred_language: 'english',
  other_language: 'test-other_language',
  is_head_of_household: false,
  relationship_to_head: 'self',
  has_disability: false,
  requires_accessibility: false,
  is_veteran: false,
  is_active_military: false,
    ...overrides
  };
}

export function createSurvivorList(count: number, overrides?: Partial<CreateSurvivor>): CreateSurvivor[] {
  return Array.from({ length: count }, (_, i) =>
    createSurvivorData({ ...overrides })
  );
}
