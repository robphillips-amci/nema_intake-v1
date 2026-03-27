import type { CreateSurvivorHousehold } from '../../api/schemas/SurvivorHousehold';

export function createSurvivorHouseholdData(overrides?: Partial<CreateSurvivorHousehold>): CreateSurvivorHousehold {
  return {
  disaster_event_id: null,
  household_number: 'test-household_number',
  head_survivor_id: null,
  household_size: 0,
  damaged_address: 'test-damaged_address',
  damaged_address_county: 'test-damaged_address_county',
  damaged_address_state: 'test-damaged_address_state',
  damaged_address_zip: 'test-damaged_address_zip',
  current_address: 'test-current_address',
  is_displaced: false,
  owns_or_rents: 'own',
  damage_level: 'none',
  home_habitable: false,
  water_damage_height: 'none',
  pre_disaster_annual_income: null,
  current_annual_income: null,
  income_verified: false,
  receives_snap: false,
  receives_tanf: false,
  receives_ssi: false,
  has_homeowners_insurance: false,
  has_flood_insurance: false,
  has_renters_insurance: false,
  insurance_claim_filed: false,
  insurance_settlement_amount: null,
  insurance_claim_status: 'not_filed',
  personal_property_damaged: false,
  vehicle_damaged: false,
  has_disaster_related_death: false,
  needs_temporary_housing: false,
  needs_home_repair: false,
  has_medical_needs: false,
  has_childcare_needs: false,
  employment_impacted: false,
  consent_share_information: false,
  consent_date: new Date().toISOString().split('T')[0],
  status: 'draft',
    ...overrides
  };
}

export function createSurvivorHouseholdList(count: number, overrides?: Partial<CreateSurvivorHousehold>): CreateSurvivorHousehold[] {
  return Array.from({ length: count }, (_, i) =>
    createSurvivorHouseholdData({ ...overrides })
  );
}
