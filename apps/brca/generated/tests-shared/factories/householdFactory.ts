import type { CreateHousehold } from '../../api/schemas/Household';

export function createHouseholdData(overrides?: Partial<CreateHousehold>): CreateHousehold {
  return {
  household_number: 'test-household_number',
  primary_address: 'test-primary_address',
  mailing_address: 'test-mailing_address',
  phone_primary: 'test-phone_primary',
  phone_secondary: 'test-phone_secondary',
  email: 'test-email',
  preferred_contact_method: 'phone',
  preferred_language: 'english',
  other_language: 'test-other_language',
  household_size: 0,
  total_annual_income: null,
  income_verified_date: new Date().toISOString().split('T')[0],
  income_verification_expiry: new Date().toISOString().split('T')[0],
  county: 'test-county',
  homeless: false,
  veteran_household: false,
  receives_snap: false,
  receives_tanf: false,
  receives_ssi: false,
  consent_share_information: false,
  consent_date: new Date().toISOString().split('T')[0],
  status: 'active',
    ...overrides
  };
}

export function createHouseholdList(count: number, overrides?: Partial<CreateHousehold>): CreateHousehold[] {
  return Array.from({ length: count }, (_, i) =>
    createHouseholdData({ ...overrides })
  );
}
