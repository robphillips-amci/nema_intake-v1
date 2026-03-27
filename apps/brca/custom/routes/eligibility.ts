/**
 * Custom eligibility routes
 *
 * Provides endpoints for running eligibility determinations
 * and retrieving eligibility results.
 */

import { Router } from 'express';
import { z } from 'zod';
import { eligibilityEngine, EligibilityResult, ProgramDetermination } from '../services/EligibilityEngine.js';

export const eligibilityRouter = Router();

// Schema for eligibility check request
const CheckEligibilityRequestSchema = z.object({
  household_id: z.string().uuid(),
  person_ids: z.array(z.string().uuid()).optional(),
  save_determinations: z.boolean().optional().default(false),
});

// Schema for quick eligibility preview (doesn't save)
const PreviewEligibilityRequestSchema = z.object({
  household_id: z.string().uuid(),
  person_ids: z.array(z.string().uuid()).optional(),
});

/**
 * POST /api/eligibility/check
 *
 * Run eligibility determination for a household and optionally its members.
 * Can optionally save the determination records.
 */
eligibilityRouter.post('/eligibility/check', async (req, res, next) => {
  try {
    const { household_id, person_ids, save_determinations } =
      CheckEligibilityRequestSchema.parse(req.body);

    // Run eligibility determination
    const result = await eligibilityEngine.determineEligibility(household_id, person_ids);

    // Optionally save determination records
    if (save_determinations) {
      const records = await eligibilityEngine.createDeterminationRecords(result);
      await eligibilityEngine.saveDeterminations(records);
    }

    // Format response
    const response = formatEligibilityResponse(result);
    res.json(response);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/eligibility/preview
 *
 * Preview eligibility without saving. Useful for UI preview.
 */
eligibilityRouter.post('/eligibility/preview', async (req, res, next) => {
  try {
    const { household_id, person_ids } =
      PreviewEligibilityRequestSchema.parse(req.body);

    const result = await eligibilityEngine.determineEligibility(household_id, person_ids);
    const response = formatEligibilityResponse(result);

    res.json(response);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/eligibility/programs
 *
 * Get all active programs with their eligibility summaries.
 */
eligibilityRouter.get('/eligibility/programs', async (req, res, next) => {
  try {
    // Force reload programs
    await eligibilityEngine.loadProgramsAndRules();

    // Return program summaries
    // Access programs through the determineEligibility to get internal state
    // For now, we'll create a fresh check
    const dummyResult = {
      programs: [],
    };

    res.json({
      message: 'Use POST /api/eligibility/check to run eligibility',
      note: 'Programs are loaded dynamically from the database',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/eligibility/fpl
 *
 * Get current Federal Poverty Level guidelines.
 */
eligibilityRouter.get('/eligibility/fpl', async (req, res) => {
  const fpl: Record<number, { annual: number; monthly: number }> = {};

  for (let size = 1; size <= 12; size++) {
    const annual = eligibilityEngine.getFplAmount(size);
    fpl[size] = {
      annual,
      monthly: Math.round(annual / 12),
    };
  }

  res.json({
    year: 2024,
    guidelines: fpl,
    note: 'For Alaska and Hawaii, multiply by 1.25 and 1.15 respectively',
  });
});

/**
 * POST /api/eligibility/calculate-fpl
 *
 * Calculate FPL percentage for given income and household size.
 */
const CalculateFplRequestSchema = z.object({
  income: z.number().positive(),
  household_size: z.number().int().min(1).max(20),
});

eligibilityRouter.post('/eligibility/calculate-fpl', async (req, res, next) => {
  try {
    const { income, household_size } = CalculateFplRequestSchema.parse(req.body);

    const fplAmount = eligibilityEngine.getFplAmount(household_size);
    const fplPercent = eligibilityEngine.calculateFplPercent(income, household_size);

    res.json({
      income,
      household_size,
      fpl_guideline: fplAmount,
      fpl_percent: fplPercent,
      thresholds: {
        '100%': fplAmount,
        '125%': Math.round(fplAmount * 1.25),
        '130%': Math.round(fplAmount * 1.30),
        '150%': Math.round(fplAmount * 1.50),
        '185%': Math.round(fplAmount * 1.85),
        '200%': Math.round(fplAmount * 2.00),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Format the eligibility result for API response
 */
function formatEligibilityResponse(result: EligibilityResult) {
  // Group programs by eligibility status
  const eligible: FormattedDetermination[] = [];
  const notEligible: FormattedDetermination[] = [];
  const conditional: FormattedDetermination[] = [];

  // Process household determinations
  for (const det of result.household_determinations) {
    const formatted = formatDetermination(det, null);
    if (det.status === 'eligible') {
      eligible.push(formatted);
    } else if (det.status === 'conditionally_eligible') {
      conditional.push(formatted);
    } else {
      notEligible.push(formatted);
    }
  }

  // Process person determinations
  const personResults: PersonEligibilityResult[] = [];
  for (const [personId, { person, determinations }] of Array.from(result.person_determinations)) {
    const personEligible: FormattedDetermination[] = [];
    const personNotEligible: FormattedDetermination[] = [];
    const personConditional: FormattedDetermination[] = [];

    for (const det of determinations) {
      const formatted = formatDetermination(det, person);
      if (det.status === 'eligible') {
        personEligible.push(formatted);
      } else if (det.status === 'conditionally_eligible') {
        personConditional.push(formatted);
      } else {
        personNotEligible.push(formatted);
      }
    }

    personResults.push({
      person_id: personId,
      person_name: `${person.first_name} ${person.last_name}`,
      age: eligibilityEngine.calculateAge(new Date(person.date_of_birth)),
      eligible: personEligible,
      conditionally_eligible: personConditional,
      not_eligible: personNotEligible,
      summary: {
        total_programs: determinations.length,
        eligible_count: personEligible.length,
        conditional_count: personConditional.length,
        not_eligible_count: personNotEligible.length,
      },
    });
  }

  return {
    household: {
      id: result.household.id,
      household_number: result.household.household_number,
      county: result.household.county,
      household_size: result.household.household_size,
      total_annual_income: result.household.total_annual_income,
      income_as_fpl_percent: eligibilityEngine.calculateFplPercent(
        Number(result.household.total_annual_income) || 0,
        result.household.household_size
      ),
      receives_snap: result.household.receives_snap,
      receives_tanf: result.household.receives_tanf,
      receives_ssi: result.household.receives_ssi,
      homeless: result.household.homeless,
    },
    household_programs: {
      eligible,
      conditionally_eligible: conditional,
      not_eligible: notEligible,
    },
    person_results: personResults,
    summary: {
      household_eligible_programs: eligible.length,
      household_conditional_programs: conditional.length,
      household_not_eligible_programs: notEligible.length,
      persons_evaluated: personResults.length,
    },
    fpl_guidelines: result.fpl_used,
    evaluated_at: new Date().toISOString(),
  };
}

interface FormattedDetermination {
  program_code: string;
  program_name: string;
  category: string;
  determination_method: string;
  categorical_basis?: string;
  reasons: string[];
  rule_details?: RuleDetail[];
  income_as_fpl_percent?: number;
}

interface RuleDetail {
  rule_code: string;
  rule_name: string;
  passed: boolean;
  actual_value: string | number | boolean | null;
  required_value: string | number | boolean | null;
  message: string;
}

interface PersonEligibilityResult {
  person_id: string;
  person_name: string;
  age: number;
  eligible: FormattedDetermination[];
  conditionally_eligible: FormattedDetermination[];
  not_eligible: FormattedDetermination[];
  summary: {
    total_programs: number;
    eligible_count: number;
    conditional_count: number;
    not_eligible_count: number;
  };
}

function formatDetermination(
  det: ProgramDetermination,
  person: { first_name: string; last_name: string; date_of_birth: Date } | null
): FormattedDetermination {
  return {
    program_code: det.program.program_code,
    program_name: det.program.name,
    category: det.program.category,
    determination_method: det.determination_method,
    categorical_basis: det.categorical_basis,
    reasons: det.eligibility_reasons,
    rule_details: det.rule_results.length > 0
      ? det.rule_results.map(r => ({
          rule_code: r.rule_code,
          rule_name: r.rule_name,
          passed: r.passed,
          actual_value: r.actual_value,
          required_value: r.required_value,
          message: r.message,
        }))
      : undefined,
    income_as_fpl_percent: det.income_as_fpl_percent,
  };
}
