/**
 * Eligibility Determination API Routes
 *
 * POST /api/eligibility/determine - Run eligibility for a household
 * GET /api/eligibility/:id - Get previous determination
 */

import { Router } from 'express';
import { z } from 'zod';
import { repositories } from '../../runtime/repositories.js';
import {
  getEligibilityService,
  type NemaEligibilityContext,
  type NemaRule,
  type Program,
} from '../eligibility/index.js';

export const eligibilityRouter = Router();

// =============================================================================
// Request Schemas
// =============================================================================

const DetermineEligibilitySchema = z.object({
  disaster_event_id: z.string().uuid(),
  survivor_household_id: z.string().uuid(),
  survivor_id: z.string().uuid().optional(),
});

// =============================================================================
// Routes
// =============================================================================

/**
 * Run eligibility determination for a household.
 */
eligibilityRouter.post('/eligibility/determine', async (req, res, next) => {
  try {
    const { disaster_event_id, survivor_household_id, survivor_id } =
      DetermineEligibilitySchema.parse(req.body);

    // Fetch disaster event
    const disaster = await repositories.disasterevent.findById(disaster_event_id);
    if (!disaster) {
      return res.status(404).json({ error: 'Disaster event not found' });
    }

    // Fetch household
    const household = await repositories.survivorhousehold.findById(survivor_household_id);
    if (!household) {
      return res.status(404).json({ error: 'Survivor household not found' });
    }

    // Fetch survivor (head of household or specified)
    let survivor;
    if (survivor_id) {
      survivor = await repositories.survivor.findById(survivor_id);
    } else if (household.head_survivor_id) {
      survivor = await repositories.survivor.findById(household.head_survivor_id);
    }

    if (!survivor) {
      return res.status(404).json({ error: 'Survivor not found' });
    }

    // Fetch previous assistance
    const assistanceResult = await repositories.assistance.findAll({
      filters: { survivor_household_id },
    });
    const previousAssistance = assistanceResult.data;

    // Fetch active programs for this disaster
    const disasterPrograms = await repositories.disasterprogram.findAll({
      filters: { disaster_event_id, is_active: true },
    });

    // Fetch program details
    const programsResult = await repositories.program.findAll({
      filters: { is_active: true },
    });
    const activePrograms = programsResult.data.filter((p) =>
      disasterPrograms.data.some((dp) => dp.program_id === p.id)
    );

    // Fetch all eligibility rules (repository doesn't support filters yet)
    const allRulesResult = await repositories.eligibilityrule.findAll({});
    const allRules = allRulesResult.data;

    // Group by program and filter active rules
    const rulesByProgram = new Map<string, NemaRule[]>();
    for (const program of activePrograms) {
      const programRules = allRules.filter(
        (r) => r.program_id === program.id && r.is_active
      );
      rulesByProgram.set(
        program.id,
        programRules.map((r) => ({
          ...r,
          id: r.id,
          program_id: r.program_id, // Explicitly include program_id
          rule_code: r.rule_code,
          name: r.name,
          description: r.description,
          applies_to: r.applies_to,
          field_path: r.field_path,
          operator: r.operator,
          value: r.value,
          value_min: r.value_min,
          value_max: r.value_max,
          values: r.values,
          rule_logic: r.rule_logic,
          priority_order: r.priority_order,
          is_active: r.is_active,
          failure_message: r.failure_message,
          success_message: r.success_message,
        })) as NemaRule[]
      );
    }

    // Build evaluation context
    const context: NemaEligibilityContext = {
      disaster: {
        id: disaster.id,
        disaster_number: disaster.disaster_number,
        disaster_type: disaster.disaster_type,
        state_abbr: disaster.state_abbr,
        declared_counties: disaster.declared_counties,
        fema_ia_available: disaster.fema_ia_available,
        sba_loans_available: disaster.sba_loans_available,
      },
      household: {
        id: household.id,
        household_size: household.household_size,
        damaged_address_county: household.damaged_address_county,
        damaged_address_state: household.damaged_address_state,
        owns_or_rents: household.owns_or_rents,
        damage_level: household.damage_level,
        home_habitable: household.home_habitable,
        pre_disaster_annual_income: Number(household.pre_disaster_annual_income),
        current_annual_income: household.current_annual_income
          ? Number(household.current_annual_income)
          : undefined,
        receives_snap: household.receives_snap,
        receives_tanf: household.receives_tanf,
        receives_ssi: household.receives_ssi,
        has_homeowners_insurance: household.has_homeowners_insurance,
        has_flood_insurance: household.has_flood_insurance,
        has_renters_insurance: household.has_renters_insurance,
        insurance_claim_filed: household.insurance_claim_filed,
        insurance_settlement_amount: household.insurance_settlement_amount
          ? Number(household.insurance_settlement_amount)
          : undefined,
        is_displaced: household.is_displaced,
        needs_temporary_housing: household.needs_temporary_housing,
        needs_home_repair: household.needs_home_repair,
        has_medical_needs: household.has_medical_needs,
        has_childcare_needs: household.has_childcare_needs,
        employment_impacted: household.employment_impacted,
      },
      survivor: {
        id: survivor.id,
        citizenship_status: survivor.citizenship_status,
        is_veteran: survivor.is_veteran,
        is_active_military: survivor.is_active_military,
        has_disability: survivor.has_disability,
      },
      previous_assistance: previousAssistance.map((a) => ({
        program_id: a.program_id,
        program_type: '', // Would need to join with programs
        dob_category: a.dob_category,
        dob_purpose: a.dob_purpose,
        amount_received: Number(a.amount_received ?? 0),
        is_loan: a.is_loan,
      })),
    };

    // Run eligibility determination
    const service = getEligibilityService();
    const programs: Program[] = activePrograms.map((p) => ({
      id: p.id,
      program_code: p.program_code,
      name: p.name,
      program_type: p.program_type,
      max_benefit_amount: p.max_benefit_amount ? Number(p.max_benefit_amount) : undefined,
      dob_category: p.dob_category,
      eligibility_summary: p.eligibility_summary,
    }));

    const result = service.evaluateAll(context, programs, rulesByProgram);

    // Save determinations
    for (const programResult of result.programs) {
      await repositories.eligibilitydetermination.create({
        disaster_event_id,
        survivor_household_id,
        survivor_id: survivor.id,
        program_id: programResult.program_id,
        determination_number: `DET-${Date.now()}-${programResult.program_code}`,
        status: programResult.outcome,
        determination_method: 'automated',
        rule_results: programResult.rule_results,
        eligibility_reasons: programResult.denial_reasons,
        estimated_benefit_amount: programResult.estimated_benefit?.toString(),
        dob_offset_amount: programResult.dob_offset?.toString(),
        net_benefit_amount: programResult.net_benefit?.toString(),
        determined_at: result.determined_at.toISOString(),
        next_steps: programResult.next_steps,
      });
    }

    res.json({
      success: true,
      result: {
        ...result,
        // Convert Date to ISO string for JSON
        determined_at: result.determined_at.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get eligibility determination by ID.
 */
eligibilityRouter.get('/eligibility/determinations/:id', async (req, res, next) => {
  try {
    const determination = await repositories.eligibilitydetermination.findById(req.params.id);
    if (!determination) {
      return res.status(404).json({ error: 'Determination not found' });
    }
    res.json(determination);
  } catch (error) {
    next(error);
  }
});

/**
 * Get all determinations for a household.
 */
eligibilityRouter.get('/eligibility/household/:householdId', async (req, res, next) => {
  try {
    const result = await repositories.eligibilitydetermination.findAll({
      filters: { survivor_household_id: req.params.householdId },
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});
