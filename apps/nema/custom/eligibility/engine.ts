/**
 * NEMA Eligibility Engine
 *
 * Determines disaster survivor eligibility for assistance programs.
 * Built on @cohesive/rules-engine with NEMA-specific operators.
 */

import {
  createRulesEngine,
  createStandardOutcomeResolver,
  mergeOperators,
  getNestedValue,
  type RulesEngine,
  type Rule,
  type EvaluationResult,
} from '@cohesive/rules-engine';

import {
  type NemaEligibilityContext,
  type NemaEligibilityOutcome,
  type NemaRule,
  type ProgramEligibility,
  type EligibilityDeterminationResult,
} from './types.js';

import { nemaOperators, calculateFPLPercent } from './operators.js';

// =============================================================================
// Context Accessor
// =============================================================================

/**
 * Extract values from the NEMA eligibility context.
 * Supports dot notation paths like 'household.damage_level' or 'survivor.citizenship_status'.
 */
function nemaContextAccessor(
  context: NemaEligibilityContext,
  fieldPath: string,
  rule: Rule
): unknown {
  // Handle special paths
  if (fieldPath === 'computed.fpl_percent') {
    return (
      context.computed?.fpl_percent ??
      calculateFPLPercent(
        context.household.pre_disaster_annual_income,
        context.household.household_size,
        context.household.damaged_address_state
      )
    );
  }

  if (fieldPath === 'computed.has_categorical_eligibility') {
    return (
      context.household.receives_snap ||
      context.household.receives_tanf ||
      context.household.receives_ssi
    );
  }

  // Use standard nested value accessor
  return getNestedValue(context, fieldPath);
}

// =============================================================================
// Outcome Resolver
// =============================================================================

/**
 * NEMA-specific outcome resolver.
 * Determines eligibility based on rule results.
 */
function nemaOutcomeResolver(
  results: Array<{ rule_logic: string; passed: boolean }>,
  orGroups: Array<{ passed: boolean }>,
  context: NemaEligibilityContext
): NemaEligibilityOutcome {
  // Check if any must_pass rules failed
  const mustPassFailed = results.filter(
    (r) => r.rule_logic === 'must_pass' && !r.passed
  );

  // Check if any OR groups failed
  const orGroupsFailed = orGroups.filter((g) => !g.passed);

  // If any must_pass failed or OR groups failed, not eligible
  if (mustPassFailed.length > 0 || orGroupsFailed.length > 0) {
    return 'not_eligible';
  }

  // Check for should_pass warnings
  const shouldPassFailed = results.filter(
    (r) => r.rule_logic === 'should_pass' && !r.passed
  );

  // If there are warnings, conditionally eligible
  if (shouldPassFailed.length > 0) {
    return 'conditionally_eligible';
  }

  // All passed
  return 'eligible';
}

// =============================================================================
// Engine Factory
// =============================================================================

export interface NemaEngineConfig {
  debug?: boolean;
}

/**
 * Create a NEMA eligibility engine instance.
 */
export function createNemaEligibilityEngine(
  config: NemaEngineConfig = {}
): RulesEngine<NemaEligibilityContext, NemaEligibilityOutcome> {
  return createRulesEngine<NemaEligibilityContext, NemaEligibilityOutcome>({
    name: 'nema-eligibility',
    contextAccessor: nemaContextAccessor,
    outcomeResolver: nemaOutcomeResolver,
    customOperators: mergeOperators(nemaOperators),
    debug: config.debug,

    beforeEvaluate: (context, rules) => {
      // Pre-compute FPL percentage
      if (!context.computed) {
        context.computed = {
          fpl_percent: calculateFPLPercent(
            context.household.pre_disaster_annual_income,
            context.household.household_size,
            context.household.damaged_address_state
          ),
          total_housing_assistance_received: context.previous_assistance
            .filter((a) => a.dob_purpose === 'housing')
            .reduce((sum, a) => sum + a.amount_received, 0),
          total_insurance_received: context.household.insurance_settlement_amount ?? 0,
          has_categorical_eligibility:
            context.household.receives_snap ||
            context.household.receives_tanf ||
            context.household.receives_ssi ||
            false,
        };
      }
    },
  });
}

// =============================================================================
// High-Level API
// =============================================================================

export interface Program {
  id: string;
  program_code: string;
  name: string;
  program_type: string;
  max_benefit_amount?: number;
  dob_category: string;
  eligibility_summary: string;
}

/**
 * NemaEligibilityService - High-level service for eligibility determination.
 */
export class NemaEligibilityService {
  private engine: RulesEngine<NemaEligibilityContext, NemaEligibilityOutcome>;

  constructor(config: NemaEngineConfig = {}) {
    this.engine = createNemaEligibilityEngine(config);
  }

  /**
   * Evaluate eligibility for a single program.
   */
  evaluateProgram(
    context: NemaEligibilityContext,
    program: Program,
    rules: NemaRule[]
  ): ProgramEligibility {
    // Filter rules for this program - EXPLICITLY filter by program_id as a safety measure
    const programRules = rules.filter(
      (r) => r.is_active && r.program_id === program.id
    );

    // Run evaluation
    const result = this.engine.evaluate(
      context,
      programRules as Rule[],
      context.household.id,
      'household'
    );

    // Calculate benefit estimation
    const { estimatedBenefit, dobOffset, netBenefit } = this.calculateBenefit(
      context,
      program,
      result
    );

    // Build denial reasons
    const denialReasons = result.rule_results
      .filter((r) => !r.passed && r.rule_logic === 'must_pass')
      .map((r) => r.message);

    // Build next steps
    const nextSteps = this.getNextSteps(program, result.outcome, denialReasons);

    return {
      program_id: program.id,
      program_code: program.program_code,
      program_name: program.name,
      program_type: program.program_type,
      outcome: result.outcome,
      rule_results: result.rule_results,
      estimated_benefit: estimatedBenefit,
      dob_offset: dobOffset,
      net_benefit: netBenefit,
      next_steps: nextSteps,
      denial_reasons: denialReasons.length > 0 ? denialReasons : undefined,
    };
  }

  /**
   * Evaluate eligibility for all programs.
   */
  evaluateAll(
    context: NemaEligibilityContext,
    programs: Program[],
    rulesByProgram: Map<string, NemaRule[]>
  ): EligibilityDeterminationResult {
    const programResults: ProgramEligibility[] = [];

    for (const program of programs) {
      const rules = rulesByProgram.get(program.id) ?? [];
      const result = this.evaluateProgram(context, program, rules);
      programResults.push(result);
    }

    // Calculate summary
    const summary = {
      eligible_count: programResults.filter((p) => p.outcome === 'eligible').length,
      conditional_count: programResults.filter(
        (p) => p.outcome === 'conditionally_eligible'
      ).length,
      not_eligible_count: programResults.filter(
        (p) => p.outcome === 'not_eligible'
      ).length,
      total_estimated_benefit: programResults
        .filter((p) => p.outcome === 'eligible' || p.outcome === 'conditionally_eligible')
        .reduce((sum, p) => sum + (p.net_benefit ?? 0), 0),
    };

    return {
      disaster_event_id: context.disaster.id,
      survivor_household_id: context.household.id,
      survivor_id: context.survivor.id,
      determined_at: new Date(),
      programs: programResults,
      summary,
    };
  }

  /**
   * Calculate estimated benefit with DOB offset.
   */
  private calculateBenefit(
    context: NemaEligibilityContext,
    program: Program,
    result: EvaluationResult<NemaEligibilityOutcome>
  ): { estimatedBenefit: number; dobOffset: number; netBenefit: number } {
    if (result.outcome === 'not_eligible') {
      return { estimatedBenefit: 0, dobOffset: 0, netBenefit: 0 };
    }

    // Start with max benefit or estimated amount
    const maxBenefit = program.max_benefit_amount ?? 0;

    // Calculate DOB offset based on previous assistance in same category
    let dobOffset = 0;
    if (program.dob_category !== 'exempt') {
      for (const assistance of context.previous_assistance) {
        if (
          assistance.dob_category === program.dob_category &&
          !assistance.is_loan // Loans don't count toward DOB
        ) {
          dobOffset += assistance.amount_received;
        }
      }

      // Insurance also counts toward DOB for FEMA programs
      if (program.dob_category === 'fema_ihp') {
        dobOffset += context.household.insurance_settlement_amount ?? 0;
      }
    }

    const netBenefit = Math.max(0, maxBenefit - dobOffset);

    return {
      estimatedBenefit: maxBenefit,
      dobOffset,
      netBenefit,
    };
  }

  /**
   * Generate next steps based on eligibility outcome.
   */
  private getNextSteps(
    program: Program,
    outcome: NemaEligibilityOutcome,
    denialReasons: string[]
  ): string {
    switch (outcome) {
      case 'eligible':
        if (program.program_type.startsWith('fema_')) {
          return 'Register with FEMA at DisasterAssistance.gov or call 1-800-621-3362';
        }
        if (program.program_type === 'sba_disaster_loan') {
          return 'Apply for SBA disaster loan at disasterloanassistance.sba.gov';
        }
        if (program.program_type === 'red_cross') {
          return 'Contact your local Red Cross chapter or visit a Disaster Recovery Center';
        }
        return `Contact ${program.name} to apply`;

      case 'conditionally_eligible':
        return 'Additional information may be needed. A case worker will contact you.';

      case 'not_eligible':
        if (denialReasons.length > 0) {
          return `Not eligible: ${denialReasons[0]}`;
        }
        return 'You do not meet the eligibility requirements for this program.';

      default:
        return 'Your application is being processed.';
    }
  }
}

// =============================================================================
// Singleton Instance
// =============================================================================

let _instance: NemaEligibilityService | null = null;

/**
 * Get singleton instance of the eligibility service.
 */
export function getEligibilityService(): NemaEligibilityService {
  if (!_instance) {
    _instance = new NemaEligibilityService();
  }
  return _instance;
}
