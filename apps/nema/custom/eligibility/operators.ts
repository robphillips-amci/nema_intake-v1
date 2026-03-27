/**
 * NEMA Eligibility Engine - Custom Operators
 *
 * Disaster-specific operators for eligibility determination.
 */

import type { OperatorRegistry, Rule } from '@cohesive/rules-engine';
import {
  type NemaEligibilityContext,
  type DamageLevel,
  DAMAGE_LEVELS,
  FEDERAL_ELIGIBLE_CITIZENSHIP,
  FPL_2024,
  type FPLRegion,
} from './types.js';

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Calculate Federal Poverty Level for a household size and region.
 */
function getFPL(householdSize: number, region: FPLRegion = 'continental'): number {
  const table = FPL_2024[region];
  if (householdSize <= 8) {
    return table[householdSize as keyof typeof table] as number;
  }
  // For households > 8, use base + additional per person
  return (table[8] as number) + (householdSize - 8) * table.additionalPerson;
}

/**
 * Calculate income as percentage of FPL.
 */
export function calculateFPLPercent(
  annualIncome: number,
  householdSize: number,
  state: string
): number {
  // Determine region based on state
  const region: FPLRegion = state === 'AK' ? 'alaska' : state === 'HI' ? 'hawaii' : 'continental';
  const fpl = getFPL(householdSize, region);
  return Math.round((annualIncome / fpl) * 100);
}

/**
 * Compare damage levels by severity.
 */
function compareDamageLevel(
  actual: DamageLevel | string,
  target: DamageLevel | string,
  comparison: 'equals' | 'at_least' | 'at_most'
): boolean {
  const actualSeverity = DAMAGE_LEVELS[actual as DamageLevel] ?? -1;
  const targetSeverity = DAMAGE_LEVELS[target as DamageLevel] ?? -1;

  switch (comparison) {
    case 'equals':
      return actualSeverity === targetSeverity;
    case 'at_least':
      return actualSeverity >= targetSeverity;
    case 'at_most':
      return actualSeverity <= targetSeverity;
    default:
      return false;
  }
}

// =============================================================================
// NEMA Operators
// =============================================================================

export const nemaOperators: OperatorRegistry<NemaEligibilityContext> = {
  // ---------------------------------------------------------------------------
  // Standard Operator Aliases (for compatibility with rule definitions)
  // ---------------------------------------------------------------------------

  /**
   * Alias for 'in' operator - checks if actual value is in the expected values array.
   */
  in_array: (actual, expected) => {
    if (!expected.values || !Array.isArray(expected.values)) {
      return false;
    }
    if (actual === null || actual === undefined) {
      return false;
    }
    return expected.values.map(String).includes(String(actual));
  },

  /**
   * Alias for 'not_in' operator.
   */
  not_in_array: (actual, expected) => {
    if (!expected.values || !Array.isArray(expected.values)) {
      return true;
    }
    if (actual === null || actual === undefined) {
      return true;
    }
    return !expected.values.map(String).includes(String(actual));
  },

  // ---------------------------------------------------------------------------
  // Disaster Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if household is in a disaster-declared county.
   */
  in_declared_county: (actual, expected, rule, context) => {
    const county = context.household.damaged_address_county;
    const declaredCounties = context.disaster.declared_counties;

    // Case-insensitive comparison
    return declaredCounties.some(
      (c) => c.toLowerCase() === county.toLowerCase()
    );
  },

  /**
   * Check disaster type.
   */
  disaster_type_is: (actual, expected, rule, context) => {
    const expectedTypes = expected.values ?? [expected.value];
    return expectedTypes.includes(context.disaster.disaster_type);
  },

  /**
   * Check if FEMA Individual Assistance is available.
   */
  fema_available: (actual, expected, rule, context) => {
    return context.disaster.fema_ia_available === true;
  },

  /**
   * Check if SBA disaster loans are available.
   */
  sba_available: (actual, expected, rule, context) => {
    return context.disaster.sba_loans_available === true;
  },

  // ---------------------------------------------------------------------------
  // Income Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if income is below a percentage of FPL.
   * Rule should have metadata.fpl_percent or value as the threshold.
   */
  income_below_fpl_percent: (actual, expected, rule, context) => {
    const threshold = (rule.metadata?.fpl_percent as number) ?? Number(expected.value) ?? 200;
    const fplPercent =
      context.computed?.fpl_percent ??
      calculateFPLPercent(
        context.household.pre_disaster_annual_income,
        context.household.household_size,
        context.household.damaged_address_state
      );
    return fplPercent < threshold;
  },

  /**
   * Check if income is at or below a percentage of FPL.
   */
  income_at_or_below_fpl_percent: (actual, expected, rule, context) => {
    const threshold = (rule.metadata?.fpl_percent as number) ?? Number(expected.value) ?? 200;
    const fplPercent =
      context.computed?.fpl_percent ??
      calculateFPLPercent(
        context.household.pre_disaster_annual_income,
        context.household.household_size,
        context.household.damaged_address_state
      );
    return fplPercent <= threshold;
  },

  // ---------------------------------------------------------------------------
  // Damage Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if damage level equals a specific level.
   */
  damage_level_equals: (actual, expected, rule, context) => {
    const targetLevel = (rule.metadata?.min_damage_level as DamageLevel) ?? (expected.value as DamageLevel);
    return compareDamageLevel(context.household.damage_level, targetLevel, 'equals');
  },

  /**
   * Check if damage level is at least a specific level.
   */
  damage_level_at_least: (actual, expected, rule, context) => {
    const targetLevel = (rule.metadata?.min_damage_level as DamageLevel) ?? (expected.value as DamageLevel);
    return compareDamageLevel(context.household.damage_level, targetLevel, 'at_least');
  },

  /**
   * Check if damage level is at most a specific level.
   */
  damage_level_at_most: (actual, expected, rule, context) => {
    const targetLevel = expected.value as DamageLevel;
    return compareDamageLevel(context.household.damage_level, targetLevel, 'at_most');
  },

  // ---------------------------------------------------------------------------
  // Benefits Operators (Categorical Eligibility)
  // ---------------------------------------------------------------------------

  /**
   * Check if household receives SNAP benefits.
   */
  receives_snap: (actual, expected, rule, context) => {
    return context.household.receives_snap === true;
  },

  /**
   * Check if household receives TANF benefits.
   */
  receives_tanf: (actual, expected, rule, context) => {
    return context.household.receives_tanf === true;
  },

  /**
   * Check if household receives SSI benefits.
   */
  receives_ssi: (actual, expected, rule, context) => {
    return context.household.receives_ssi === true;
  },

  /**
   * Check if household has categorical eligibility (receives SNAP, TANF, or SSI).
   * This auto-qualifies for many programs.
   */
  has_categorical_eligibility: (actual, expected, rule, context) => {
    return (
      context.household.receives_snap === true ||
      context.household.receives_tanf === true ||
      context.household.receives_ssi === true
    );
  },

  // ---------------------------------------------------------------------------
  // Citizenship Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if citizenship status allows federal program eligibility.
   */
  citizenship_allows_federal: (actual, expected, rule, context) => {
    const status = context.survivor.citizenship_status;
    if (!status) return false;
    return FEDERAL_ELIGIBLE_CITIZENSHIP.includes(status as typeof FEDERAL_ELIGIBLE_CITIZENSHIP[number]);
  },

  /**
   * Check citizenship status against allowed values.
   */
  citizenship_is: (actual, expected, rule, context) => {
    const allowedStatuses = expected.values ?? [expected.value];
    return allowedStatuses.includes(context.survivor.citizenship_status);
  },

  // ---------------------------------------------------------------------------
  // Housing Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if applicant is a homeowner.
   */
  is_homeowner: (actual, expected, rule, context) => {
    return context.household.owns_or_rents === 'own';
  },

  /**
   * Check if applicant is a renter.
   */
  is_renter: (actual, expected, rule, context) => {
    return context.household.owns_or_rents === 'rent';
  },

  /**
   * Check if household is displaced from primary residence.
   */
  is_displaced: (actual, expected, rule, context) => {
    return context.household.is_displaced === true;
  },

  /**
   * Check if home is not habitable.
   */
  home_not_habitable: (actual, expected, rule, context) => {
    return context.household.home_habitable === false;
  },

  // ---------------------------------------------------------------------------
  // Insurance Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if household has homeowners insurance.
   */
  has_homeowners_insurance: (actual, expected, rule, context) => {
    return context.household.has_homeowners_insurance === true;
  },

  /**
   * Check if household has flood insurance.
   */
  has_flood_insurance: (actual, expected, rule, context) => {
    return context.household.has_flood_insurance === true;
  },

  /**
   * Check if insurance settlement is less than a threshold.
   */
  insurance_less_than: (actual, expected, rule, context) => {
    const threshold = Number(expected.value) ?? 0;
    const settlement = context.household.insurance_settlement_amount ?? 0;
    return settlement < threshold;
  },

  // ---------------------------------------------------------------------------
  // Duplication of Benefits (DOB) Operators
  // ---------------------------------------------------------------------------

  /**
   * Check if no prior assistance was received for a specific purpose.
   * Used to prevent DOB.
   */
  no_prior_assistance_for_purpose: (actual, expected, rule, context) => {
    const purpose = (rule.metadata?.dob_purpose as string) ?? expected.value;
    const priorForPurpose = context.previous_assistance.filter(
      (a) => a.dob_purpose === purpose && a.amount_received > 0
    );
    return priorForPurpose.length === 0;
  },

  /**
   * Check if total assistance received is below a threshold.
   */
  total_assistance_below: (actual, expected, rule, context) => {
    const threshold = Number(expected.value) ?? 0;
    const category = rule.metadata?.dob_category as string;

    let total = 0;
    for (const assistance of context.previous_assistance) {
      if (!category || assistance.dob_category === category) {
        total += assistance.amount_received;
      }
    }

    return total < threshold;
  },
};
