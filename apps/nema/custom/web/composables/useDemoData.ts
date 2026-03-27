/**
 * Demo Data for NEMA Intake Wizard
 *
 * Provides realistic test data that exercises the eligibility rules engine.
 * Data is designed to qualify for multiple programs to demonstrate the full flow.
 */

import { ref } from 'vue';

export interface DemoProfile {
  name: string;
  description: string;
  data: Record<string, any>;
}

// Shared state for selected demo profile (persists across steps)
const selectedProfileIndex = ref<number | null>(null);

/**
 * Get the currently selected profile index
 */
export function getSelectedProfileIndex(): number | null {
  return selectedProfileIndex.value;
}

/**
 * Set the selected profile index
 */
export function setSelectedProfileIndex(index: number): void {
  selectedProfileIndex.value = index;
}

/**
 * Check if a profile has been selected
 */
export function hasSelectedProfile(): boolean {
  return selectedProfileIndex.value !== null;
}

/**
 * Clear the selected profile (reset for new session)
 */
export function clearSelectedProfile(): void {
  selectedProfileIndex.value = null;
}

/**
 * Demo profiles that test different eligibility scenarios
 */
export const demoProfiles: DemoProfile[] = [
  {
    name: 'Mixed Eligibility (Recommended)',
    description: 'Shows varied results - eligible for some, not others',
    data: {
      // Contact
      first_name: 'Maria',
      last_name: 'Santos',
      email: 'maria.santos@example.com',
      phone_number: '828-555-0123',
      preferred_contact_method: 'phone',
      language_preference: 'spanish',

      // Household - In declared county, moderate income
      household_size: 3,
      damaged_address_street: '456 Riverside Drive',
      damaged_address_city: 'Asheville',
      damaged_address_county: 'Buncombe',
      damaged_address_state: 'NC',
      damaged_address_zip: '28801',
      owns_or_rents: 'rent',
      is_primary_residence: true,

      // Damage - Major damage, displaced
      damage_level: 'major',
      home_habitable: false,
      is_displaced: true,
      damage_description: 'Flooding caused extensive damage. Currently staying with family.',

      // Income - Above 200% FPL for household of 3 (~$50k threshold)
      // This makes them INELIGIBLE for State Grant (income-based)
      pre_disaster_annual_income: 62000,
      receives_snap: false,
      receives_tanf: false,
      receives_ssi: false,
      has_homeowners_insurance: false,
      has_flood_insurance: false,
      insurance_claim_filed: false,

      // Citizenship - Permanent resident (eligible for federal programs)
      citizenship_status: 'permanent_resident',
      is_veteran: false,
      has_disability: false,
    },
  },
  {
    name: 'Non-Citizen with Damage',
    description: 'Ineligible for federal programs, eligible for nonprofits',
    data: {
      // Contact
      first_name: 'Carlos',
      last_name: 'Mendez',
      email: 'cmendez@example.com',
      phone_number: '828-555-0456',
      preferred_contact_method: 'text',
      language_preference: 'spanish',

      // Household
      household_size: 5,
      damaged_address_street: '789 Mountain View Rd',
      damaged_address_city: 'Black Mountain',
      damaged_address_county: 'Buncombe',
      damaged_address_state: 'NC',
      damaged_address_zip: '28711',
      owns_or_rents: 'rent',
      is_primary_residence: true,

      // Damage - Destroyed, displaced
      damage_level: 'destroyed',
      home_habitable: false,
      is_displaced: true,
      damage_description: 'Home destroyed by flooding. Lost all belongings.',

      // Income - Low income, qualifies for State Grant if citizen
      pre_disaster_annual_income: 32000,
      receives_snap: false,
      receives_tanf: false,
      receives_ssi: false,
      has_homeowners_insurance: false,
      has_flood_insurance: false,
      insurance_claim_filed: false,

      // Citizenship - "Other" status = INELIGIBLE for FEMA/SBA
      // Still ELIGIBLE for Red Cross, Crisis Counseling
      citizenship_status: 'other',
      is_veteran: false,
      has_disability: true,
    },
  },
  {
    name: 'Minimal Damage - Limited Help',
    description: 'Minor damage limits program eligibility',
    data: {
      // Contact
      first_name: 'Jennifer',
      last_name: 'Thompson',
      email: 'jthompson@example.com',
      phone_number: '828-555-0789',
      preferred_contact_method: 'email',
      language_preference: 'english',

      // Household
      household_size: 2,
      damaged_address_street: '123 Oak Street',
      damaged_address_city: 'Hendersonville',
      damaged_address_county: 'Henderson',
      damaged_address_state: 'NC',
      damaged_address_zip: '28792',
      owns_or_rents: 'own',
      is_primary_residence: true,

      // Damage - Only minor damage, still habitable
      // INELIGIBLE for FEMA Housing (requires at least minor + not habitable)
      damage_level: 'minor',
      home_habitable: true,
      is_displaced: false,
      damage_description: 'Some water in basement, minor roof leak.',

      // Income - High income
      // INELIGIBLE for State Grant (above 200% FPL)
      pre_disaster_annual_income: 95000,
      receives_snap: false,
      receives_tanf: false,
      receives_ssi: false,
      has_homeowners_insurance: true,
      has_flood_insurance: true,
      insurance_claim_filed: true,

      // Individual - US citizen
      citizenship_status: 'us_citizen',
      is_veteran: false,
      has_disability: false,
    },
  },
  {
    name: 'Full Eligibility',
    description: 'US citizen, major damage, low income - qualifies for most',
    data: {
      // Contact
      first_name: 'Robert',
      last_name: 'Williams',
      email: 'rwilliams@example.com',
      phone_number: '828-555-0321',
      preferred_contact_method: 'phone',
      language_preference: 'english',

      // Household
      household_size: 4,
      damaged_address_street: '567 River Road',
      damaged_address_city: 'Swannanoa',
      damaged_address_county: 'Buncombe',
      damaged_address_state: 'NC',
      damaged_address_zip: '28778',
      owns_or_rents: 'own',
      is_primary_residence: true,

      // Damage - Major, not habitable
      damage_level: 'major',
      home_habitable: false,
      is_displaced: true,
      damage_description: 'Severe flood damage to entire first floor. Roof damage from debris.',

      // Income - Below 200% FPL + receives SNAP (categorical eligibility)
      pre_disaster_annual_income: 38000,
      receives_snap: true,
      receives_tanf: false,
      receives_ssi: false,
      has_homeowners_insurance: true,
      has_flood_insurance: false,
      insurance_claim_filed: true,

      // Individual
      citizenship_status: 'us_citizen',
      is_veteran: true,
      has_disability: false,
    },
  },
];

/**
 * Get demo data for a specific step
 */
export function getDemoDataForStep(step: string, profileIndex: number = 0): Record<string, any> {
  const profile = demoProfiles[profileIndex] || demoProfiles[0];
  const data = profile.data;

  switch (step) {
    case 'contact':
      return {
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone_number: data.phone_number,
        preferred_contact_method: data.preferred_contact_method,
        language_preference: data.language_preference,
      };

    case 'household':
      return {
        household_size: data.household_size,
        damaged_address_street: data.damaged_address_street,
        damaged_address_city: data.damaged_address_city,
        damaged_address_county: data.damaged_address_county,
        damaged_address_state: data.damaged_address_state,
        damaged_address_zip: data.damaged_address_zip,
        owns_or_rents: data.owns_or_rents,
        is_primary_residence: data.is_primary_residence,
      };

    case 'damage':
      return {
        damage_level: data.damage_level,
        home_habitable: data.home_habitable,
        is_displaced: data.is_displaced,
        damage_description: data.damage_description,
      };

    case 'income':
      return {
        pre_disaster_annual_income: data.pre_disaster_annual_income,
        receives_snap: data.receives_snap,
        receives_tanf: data.receives_tanf,
        receives_ssi: data.receives_ssi,
        has_homeowners_insurance: data.has_homeowners_insurance,
        has_flood_insurance: data.has_flood_insurance,
        insurance_claim_filed: data.insurance_claim_filed,
        citizenship_status: data.citizenship_status,
        is_veteran: data.is_veteran,
        has_disability: data.has_disability,
      };

    default:
      return {};
  }
}

/**
 * Get all demo data (for filling entire form at once)
 */
export function getAllDemoData(profileIndex: number = 0): Record<string, any> {
  const profile = demoProfiles[profileIndex] || demoProfiles[0];
  return { ...profile.data };
}
