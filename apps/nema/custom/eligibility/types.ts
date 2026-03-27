/**
 * NEMA Eligibility Engine - Type Definitions
 *
 * Context types and operator definitions for disaster survivor eligibility.
 */

import type { Rule, EvaluationResult } from '@cohesive/rules-engine';

// =============================================================================
// Federal Poverty Level Data (2024)
// =============================================================================

export const FPL_2024 = {
  // Continental US
  continental: {
    1: 15060,
    2: 20440,
    3: 25820,
    4: 31200,
    5: 36580,
    6: 41960,
    7: 47340,
    8: 52720,
    // For households > 8, add this amount per person
    additionalPerson: 5380,
  },
  // Alaska (higher)
  alaska: {
    1: 18810,
    2: 25540,
    3: 32270,
    4: 39000,
    5: 45730,
    6: 52460,
    7: 59190,
    8: 65920,
    additionalPerson: 6730,
  },
  // Hawaii (higher)
  hawaii: {
    1: 17310,
    2: 23500,
    3: 29690,
    4: 35880,
    5: 42070,
    6: 48260,
    7: 54450,
    8: 60640,
    additionalPerson: 6190,
  },
} as const;

export type FPLRegion = keyof typeof FPL_2024;

// =============================================================================
// Damage Level Severity (for comparison operators)
// =============================================================================

export const DAMAGE_LEVELS = {
  none: 0,
  minor: 1,
  major: 2,
  destroyed: 3,
  inaccessible: 4,
} as const;

export type DamageLevel = keyof typeof DAMAGE_LEVELS;

// =============================================================================
// Citizenship Status for Federal Programs
// =============================================================================

export const FEDERAL_ELIGIBLE_CITIZENSHIP = [
  'us_citizen',
  'permanent_resident',
  'qualified_alien',
] as const;

export type CitizenshipStatus =
  | 'us_citizen'
  | 'permanent_resident'
  | 'qualified_alien'
  | 'other'
  | 'decline_to_answer';

// =============================================================================
// Evaluation Context
// =============================================================================

/**
 * Context passed to the rules engine for eligibility evaluation.
 */
export interface NemaEligibilityContext {
  // Disaster information
  disaster: {
    id: string;
    disaster_number: string;
    disaster_type: string;
    state_abbr: string;
    declared_counties: string[];
    fema_ia_available: boolean;
    sba_loans_available: boolean;
  };

  // Household information
  household: {
    id: string;
    household_size: number;
    damaged_address_county: string;
    damaged_address_state: string;
    owns_or_rents: 'own' | 'rent' | 'living_with_others' | 'homeless_before_disaster';
    damage_level: DamageLevel;
    home_habitable: boolean;
    pre_disaster_annual_income: number;
    current_annual_income?: number;
    receives_snap?: boolean;
    receives_tanf?: boolean;
    receives_ssi?: boolean;
    has_homeowners_insurance: boolean;
    has_flood_insurance: boolean;
    has_renters_insurance?: boolean;
    insurance_claim_filed?: boolean;
    insurance_settlement_amount?: number;
    is_displaced: boolean;
    needs_temporary_housing?: boolean;
    needs_home_repair?: boolean;
    has_medical_needs?: boolean;
    has_childcare_needs?: boolean;
    employment_impacted?: boolean;
  };

  // Individual survivor (head of household or applicant)
  survivor: {
    id: string;
    citizenship_status?: CitizenshipStatus;
    is_veteran?: boolean;
    is_active_military?: boolean;
    has_disability?: boolean;
  };

  // Previous assistance received (for DOB tracking)
  previous_assistance: Array<{
    program_id: string;
    program_type: string;
    dob_category: string;
    dob_purpose: 'housing' | 'personal_property' | 'other_needs';
    amount_received: number;
    is_loan: boolean;
  }>;

  // Computed values (populated by engine)
  computed?: {
    fpl_percent: number;
    total_housing_assistance_received: number;
    total_insurance_received: number;
    has_categorical_eligibility: boolean;
  };
}

// =============================================================================
// NEMA-Specific Operators
// =============================================================================

export type NemaOperator =
  // Disaster operators
  | 'in_declared_county'
  | 'disaster_type_is'
  | 'fema_available'
  | 'sba_available'

  // Income operators
  | 'income_below_fpl_percent'
  | 'income_at_or_below_fpl_percent'

  // Damage operators
  | 'damage_level_equals'
  | 'damage_level_at_least'
  | 'damage_level_at_most'

  // Benefits operators
  | 'receives_snap'
  | 'receives_tanf'
  | 'receives_ssi'
  | 'has_categorical_eligibility'

  // Citizenship operators
  | 'citizenship_allows_federal'
  | 'citizenship_is'

  // Housing operators
  | 'is_homeowner'
  | 'is_renter'
  | 'is_displaced'
  | 'home_not_habitable'

  // Insurance operators
  | 'has_homeowners_insurance'
  | 'has_flood_insurance'
  | 'insurance_less_than'

  // DOB operators
  | 'no_prior_assistance_for_purpose'
  | 'total_assistance_below';

// =============================================================================
// Eligibility Outcomes
// =============================================================================

export type NemaEligibilityOutcome =
  | 'eligible'
  | 'not_eligible'
  | 'conditionally_eligible'
  | 'needs_info'
  | 'pending_review';

// =============================================================================
// Determination Types
// =============================================================================

export interface ProgramEligibility {
  program_id: string;
  program_code: string;
  program_name: string;
  program_type: string;
  outcome: NemaEligibilityOutcome;
  rule_results: EvaluationResult<NemaEligibilityOutcome>;
  estimated_benefit?: number;
  dob_offset?: number;
  net_benefit?: number;
  next_steps?: string;
  denial_reasons?: string[];
}

export interface EligibilityDeterminationResult {
  disaster_event_id: string;
  survivor_household_id: string;
  survivor_id?: string;
  determined_at: Date;
  programs: ProgramEligibility[];
  summary: {
    eligible_count: number;
    conditional_count: number;
    not_eligible_count: number;
    total_estimated_benefit: number;
  };
}

// =============================================================================
// Rule Extensions
// =============================================================================

export interface NemaRule extends Rule<NemaOperator> {
  // Program association (required for rule filtering)
  program_id: string;

  // NEMA-specific metadata
  metadata?: {
    // For income rules
    fpl_percent?: number;

    // For damage rules
    min_damage_level?: DamageLevel;

    // For DOB rules
    dob_category?: string;
    dob_purpose?: 'housing' | 'personal_property' | 'other_needs';

    // For categorical eligibility
    categorical_programs?: string[];
  };
}
