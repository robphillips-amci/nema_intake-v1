/**
 * BRCA Eligibility Engine
 *
 * Uses @cohesive/rules-engine with BRCA-specific configuration
 * for evaluating eligibility across social service programs.
 */

import {
  createRulesEngine,
  getNestedValue,
  createStandardOutcomeResolver,
  type Rule,
  type RuleResult,
  type EvaluationResult,
  type OperatorFn,
} from '@cohesive/rules-engine';
import type { Household } from '../../generated/api/schemas/Household.js';
import type { Person } from '../../generated/api/schemas/Person.js';
import type { Program } from '../../generated/api/schemas/Program.js';
import type { EligibilityRule } from '../../generated/api/schemas/EligibilityRule.js';
import type { CreateEligibilityDetermination } from '../../generated/api/schemas/EligibilityDetermination.js';
import { repositories } from '../../runtime/repositories.js';

// =============================================================================
// FPL Configuration (2024 Federal Poverty Level)
// =============================================================================

const FPL_2024: Record<number, number> = {
  1: 15060,
  2: 20440,
  3: 25820,
  4: 31200,
  5: 36580,
  6: 41960,
  7: 47340,
  8: 52720,
};

const FPL_PER_ADDITIONAL = 5380;

function getFplAmount(householdSize: number): number {
  if (householdSize <= 8) {
    return FPL_2024[householdSize];
  }
  return FPL_2024[8] + (householdSize - 8) * FPL_PER_ADDITIONAL;
}

function calculateFplPercent(income: number, householdSize: number): number {
  const fplAmount = getFplAmount(householdSize);
  return Math.round((income / fplAmount) * 100);
}

// =============================================================================
// BRCA Context Type
// =============================================================================

export interface BrcaContext {
  household: Household;
  person: Person | null;
  program: Program;
}

// =============================================================================
// BRCA-specific Outcome Type
// =============================================================================

export type BrcaOutcome = 'eligible' | 'not_eligible' | 'conditionally_eligible';

// =============================================================================
// Helper Functions
// =============================================================================

function calculateAge(dateOfBirth: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  return age;
}

// =============================================================================
// BRCA Custom Operators
// =============================================================================

const fplPercentLte: OperatorFn<BrcaContext> = (actual, expected, _rule, context) => {
  const income = Number(context.household.total_annual_income) || 0;
  const fplPercent = calculateFplPercent(income, context.household.household_size);
  return fplPercent <= Number(expected.value);
};

// =============================================================================
// BRCA Context Accessor
// =============================================================================

function brcaContextAccessor(context: BrcaContext, fieldPath: string, rule: Rule): unknown {
  const data = rule.applies_to === 'household'
    ? context.household
    : context.person;

  if (!data) return undefined;

  // Special handling for calculated fields
  if (fieldPath === 'age' && context.person?.date_of_birth) {
    return calculateAge(new Date(context.person.date_of_birth));
  }

  // Use nested path accessor for everything else
  return getNestedValue(data as unknown as Record<string, unknown>, fieldPath);
}

// =============================================================================
// BRCA Outcome Resolver
// =============================================================================

const brcaOutcomeResolver = createStandardOutcomeResolver<BrcaContext>({
  eligible: 'eligible',
  ineligible: 'not_eligible',
  conditional: 'conditionally_eligible',
});

// =============================================================================
// Create the BRCA Rules Engine
// =============================================================================

const brcaRulesEngine = createRulesEngine<BrcaContext, BrcaOutcome>({
  name: 'brca-eligibility',
  contextAccessor: brcaContextAccessor,
  customOperators: {
    fpl_percent_lte: fplPercentLte,
  },
  outcomeResolver: brcaOutcomeResolver,
});

// =============================================================================
// Public Types (for backward compatibility)
// =============================================================================

export { RuleResult };

export interface ProgramDetermination {
  program: Program;
  status: BrcaOutcome;
  determination_method: 'automated' | 'categorical';
  categorical_basis?: string;
  rule_results: RuleResult[];
  rules_passed: number;
  rules_failed: number;
  rules_total: number;
  eligibility_reasons: string[];
  income_as_fpl_percent?: number;
}

export interface EligibilityResult {
  household: Household;
  household_determinations: ProgramDetermination[];
  person_determinations: Map<string, {
    person: Person;
    determinations: ProgramDetermination[];
  }>;
  fpl_used: Record<number, number>;
}

// =============================================================================
// BRCA Eligibility Engine Class
// =============================================================================

export class EligibilityEngine {
  private programs: Program[] = [];
  private rulesByProgram: Map<string, EligibilityRule[]> = new Map();

  /**
   * Load all active programs and their rules
   */
  async loadProgramsAndRules(): Promise<void> {
    this.programs = [];
    this.rulesByProgram.clear();

    const programResult = await repositories.program.findAll({
      filters: { is_active: true, status: 'active' }
    });
    this.programs = programResult.data;

    for (const program of this.programs) {
      const rules = await repositories.eligibilityrule.findByProgramId(program.id, true);
      this.rulesByProgram.set(program.id, rules);
    }
  }

  /**
   * Get the FPL amount for a household size
   */
  getFplAmount(householdSize: number): number {
    return getFplAmount(householdSize);
  }

  /**
   * Calculate income as a percentage of FPL
   */
  calculateFplPercent(income: number, householdSize: number): number {
    return calculateFplPercent(income, householdSize);
  }

  /**
   * Calculate a person's age from date of birth
   */
  calculateAge(dateOfBirth: Date): number {
    return calculateAge(dateOfBirth);
  }

  /**
   * Check if household has categorical eligibility for a program
   */
  checkCategoricalEligibility(
    household: Household,
    person: Person | null,
    program: Program
  ): { eligible: boolean; basis?: string } {
    const categoricalOptions = program.categorical_eligibility as string[] | null;
    if (!categoricalOptions || categoricalOptions.length === 0) {
      return { eligible: false };
    }

    // Check household-level categorical eligibility
    if (categoricalOptions.includes('snap_recipient') && household.receives_snap) {
      return { eligible: true, basis: 'snap_recipient' };
    }
    if (categoricalOptions.includes('tanf_recipient') && household.receives_tanf) {
      return { eligible: true, basis: 'tanf_recipient' };
    }
    if (categoricalOptions.includes('ssi_recipient') && household.receives_ssi) {
      return { eligible: true, basis: 'ssi_recipient' };
    }
    if (categoricalOptions.includes('homeless') && household.homeless) {
      return { eligible: true, basis: 'homeless' };
    }
    if (categoricalOptions.includes('veteran') && household.veteran_household) {
      return { eligible: true, basis: 'veteran' };
    }

    // Check person-level categorical eligibility
    if (person) {
      if (categoricalOptions.includes('foster_child') && person.foster_child) {
        return { eligible: true, basis: 'foster_child' };
      }
      if (categoricalOptions.includes('homeless') && person.homeless) {
        return { eligible: true, basis: 'homeless' };
      }
      if (categoricalOptions.includes('veteran') && person.veteran) {
        return { eligible: true, basis: 'veteran' };
      }
    }

    return { eligible: false };
  }

  /**
   * Convert EligibilityRule to generic Rule format
   */
  private toGenericRule(rule: EligibilityRule): Rule {
    return {
      id: rule.id,
      rule_code: rule.rule_code,
      name: rule.name,
      description: rule.description,
      applies_to: rule.applies_to,
      field_path: rule.field_path,
      operator: rule.operator,
      value: rule.value ?? undefined,
      value_min: rule.value_min ?? undefined,
      value_max: rule.value_max ?? undefined,
      values: rule.values ?? undefined,
      rule_logic: rule.rule_logic,
      priority_order: rule.priority_order,
      is_active: rule.is_active,
      failure_message: rule.failure_message,
      success_message: rule.success_message,
    };
  }

  /**
   * Evaluate all rules for a program using the shared rules engine
   */
  evaluateProgram(
    program: Program,
    household: Household,
    person: Person | null
  ): ProgramDetermination {
    const rules = this.rulesByProgram.get(program.id) || [];

    // First, evaluate age rules - these MUST pass regardless of categorical eligibility
    const ageRules = rules.filter(r =>
      r.field_path === 'age' && r.rule_logic === 'must_pass' && r.applies_to === 'person'
    );

    if (person && ageRules.length > 0) {
      const context: BrcaContext = { household, person, program };
      for (const ageRule of ageRules) {
        const result = brcaRulesEngine.evaluateRule(context, this.toGenericRule(ageRule));
        if (!result.passed) {
          return {
            program,
            status: 'not_eligible',
            determination_method: 'automated',
            rule_results: [result],
            rules_passed: 0,
            rules_failed: 1,
            rules_total: 1,
            eligibility_reasons: [result.message],
            income_as_fpl_percent: this.calculateFplPercent(
              Number(household.total_annual_income) || 0,
              household.household_size
            ),
          };
        }
      }
    }

    // Check categorical eligibility (only after age rules pass)
    const categorical = this.checkCategoricalEligibility(household, person, program);
    if (categorical.eligible) {
      return {
        program,
        status: 'eligible',
        determination_method: 'categorical',
        categorical_basis: categorical.basis,
        rule_results: [],
        rules_passed: 0,
        rules_failed: 0,
        rules_total: 0,
        eligibility_reasons: [`Categorically eligible as ${categorical.basis?.replace('_', ' ')}`],
        income_as_fpl_percent: this.calculateFplPercent(
          Number(household.total_annual_income) || 0,
          household.household_size
        ),
      };
    }

    // Filter rules based on applies_to
    const applicableRules = rules.filter(rule => {
      if (rule.applies_to === 'person' && !person) return false;
      return true;
    });

    // Use the shared rules engine for evaluation
    const context: BrcaContext = { household, person, program };
    const genericRules = applicableRules.map(r => this.toGenericRule(r));
    const subjectId = person?.id || household.id;
    const subjectType = person ? 'person' : 'household';

    const result = brcaRulesEngine.evaluate(context, genericRules, subjectId, subjectType);

    // Build eligibility reasons from rule results and OR groups
    const eligibilityReasons: string[] = [];

    if (result.outcome === 'not_eligible') {
      // Add failed must_pass reasons
      const mustPassFailed = result.rule_results.filter(r => r.rule_logic === 'must_pass' && !r.passed);
      eligibilityReasons.push(...mustPassFailed.map(r => r.message));

      // Add failed OR group reasons
      const failedOrGroups = result.or_groups.filter(g => !g.passed);
      for (const group of failedOrGroups) {
        const options = group.results.map(r => r.rule_name).join(' or ');
        eligibilityReasons.push(`Must meet one of: ${options}`);
      }
    } else if (result.outcome === 'conditionally_eligible') {
      eligibilityReasons.push('Meets basic eligibility requirements');
      eligibilityReasons.push(...result.warnings.map(r => `Warning: ${r.message}`));
    } else {
      // Eligible - add passing OR group reasons
      for (const group of result.or_groups.filter(g => g.passed)) {
        const passingRule = group.results.find(r => r.passed);
        if (passingRule) {
          eligibilityReasons.push(passingRule.message);
        }
      }
      if (eligibilityReasons.length === 0) {
        eligibilityReasons.push('Meets all eligibility requirements');
      }
    }

    return {
      program,
      status: result.outcome,
      determination_method: 'automated',
      rule_results: result.rule_results,
      rules_passed: result.passed_count,
      rules_failed: result.failed_count,
      rules_total: result.rule_results.length,
      eligibility_reasons: eligibilityReasons,
      income_as_fpl_percent: this.calculateFplPercent(
        Number(household.total_annual_income) || 0,
        household.household_size
      ),
    };
  }

  /**
   * Run eligibility determination for a household and its members
   */
  async determineEligibility(
    householdId: string,
    personIds?: string[]
  ): Promise<EligibilityResult> {
    await this.loadProgramsAndRules();

    const household = await repositories.household.findById(householdId);
    if (!household) {
      throw new Error(`Household not found: ${householdId}`);
    }

    const persons: Person[] = [];
    if (personIds && personIds.length > 0) {
      for (const personId of personIds) {
        const person = await repositories.person.findById(personId);
        if (person) {
          persons.push(person);
        }
      }
    }

    const householdDeterminations: ProgramDetermination[] = [];
    const personDeterminations = new Map<string, { person: Person; determinations: ProgramDetermination[] }>();

    for (const program of this.programs) {
      if (program.applies_to === 'household') {
        const determination = this.evaluateProgram(program, household, null);
        householdDeterminations.push(determination);
      } else if (program.applies_to === 'person') {
        for (const person of persons) {
          const roleFilter = program.person_role_filter as string[] | null;
          if (roleFilter && roleFilter.length > 0) {
            const personRoles = person.roles as string[] | null;
            const hasMatchingRole = personRoles?.some(r => roleFilter.includes(r)) ?? false;

            const age = this.calculateAge(new Date(person.date_of_birth));
            let inferredRole: string | null = null;
            if (age < 18) inferredRole = 'child';
            else if (age >= 60) inferredRole = 'senior';
            else inferredRole = 'adult';

            if (!hasMatchingRole && !roleFilter.includes(inferredRole)) {
              continue;
            }
          }

          const determination = this.evaluateProgram(program, household, person);

          if (!personDeterminations.has(person.id)) {
            personDeterminations.set(person.id, { person, determinations: [] });
          }
          personDeterminations.get(person.id)!.determinations.push(determination);
        }
      }
    }

    return {
      household,
      household_determinations: householdDeterminations,
      person_determinations: personDeterminations,
      fpl_used: FPL_2024,
    };
  }

  /**
   * Create eligibility determination records for a household
   */
  async createDeterminationRecords(
    result: EligibilityResult
  ): Promise<CreateEligibilityDetermination[]> {
    const records: CreateEligibilityDetermination[] = [];
    const now = new Date();
    let counter = 1;

    const generateNumber = () => {
      const prefix = 'DET';
      const date = now.toISOString().slice(0, 10).replace(/-/g, '');
      const seq = String(counter++).padStart(4, '0');
      return `${prefix}-${date}-${seq}`;
    };

    for (const det of result.household_determinations) {
      records.push({
        determination_number: generateNumber(),
        household_id: result.household.id,
        program_id: det.program.id,
        determination_date: now.toISOString(),
        status: det.status,
        determination_method: det.determination_method,
        rule_results: det.rule_results,
        rules_passed: det.rules_passed,
        rules_failed: det.rules_failed,
        rules_total: det.rules_total,
        eligibility_reasons: det.eligibility_reasons,
        categorical_basis: det.categorical_basis as 'snap_recipient' | 'tanf_recipient' | 'ssi_recipient' | 'homeless' | 'foster_child' | 'veteran' | undefined,
        household_data_snapshot: result.household,
        fpl_used: result.fpl_used,
        income_as_fpl_percent: det.income_as_fpl_percent,
        effective_date: now.toISOString().slice(0, 10),
        expiration_date: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      });
    }

    for (const [personId, { person, determinations }] of Array.from(result.person_determinations)) {
      for (const det of determinations) {
        records.push({
          determination_number: generateNumber(),
          household_id: result.household.id,
          person_id: personId,
          program_id: det.program.id,
          determination_date: now.toISOString(),
          status: det.status,
          determination_method: det.determination_method,
          rule_results: det.rule_results,
          rules_passed: det.rules_passed,
          rules_failed: det.rules_failed,
          rules_total: det.rules_total,
          eligibility_reasons: det.eligibility_reasons,
          categorical_basis: det.categorical_basis as 'snap_recipient' | 'tanf_recipient' | 'ssi_recipient' | 'homeless' | 'foster_child' | 'veteran' | undefined,
          household_data_snapshot: result.household,
          person_data_snapshot: person,
          fpl_used: result.fpl_used,
          income_as_fpl_percent: det.income_as_fpl_percent,
          effective_date: now.toISOString().slice(0, 10),
          expiration_date: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        });
      }
    }

    return records;
  }

  /**
   * Save eligibility determination records
   */
  async saveDeterminations(records: CreateEligibilityDetermination[]): Promise<void> {
    for (const record of records) {
      await repositories.eligibilitydetermination.create(record);
    }
  }
}

// Export singleton instance
export const eligibilityEngine = new EligibilityEngine();
