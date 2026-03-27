import type { CreatePerson } from '../../api/schemas/Person';

export function createPersonData(overrides?: Partial<CreatePerson>): CreatePerson {
  return {
  first_name: 'test-first_name',
  middle_name: 'test-middle_name',
  last_name: 'test-last_name',
  suffix: 'test-suffix',
  date_of_birth: new Date().toISOString().split('T')[0],
  age: 0,
  ssn: 'test-ssn',
  gender: 'male',
  race: null,
  ethnicity: 'hispanic_latino',
  relationship_to_head: 'head_of_household',
  roles: null,
  primary_language: 'english',
  disabled: false,
  disability_type: null,
  foster_child: false,
  homeless: false,
  veteran: false,
  email: 'test-email',
  phone: 'test-phone',
  emergency_contact_name: 'test-emergency_contact_name',
  emergency_contact_phone: 'test-emergency_contact_phone',
  emergency_contact_relationship: 'test-emergency_contact_relationship',
    ...overrides
  };
}

export function createPersonList(count: number, overrides?: Partial<CreatePerson>): CreatePerson[] {
  return Array.from({ length: count }, (_, i) =>
    createPersonData({ ...overrides })
  );
}
