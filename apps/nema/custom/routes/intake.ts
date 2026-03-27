/**
 * Intake Application API Routes
 *
 * These routes handle the survivor-facing wizard submission flow.
 * No authentication required - this is public-facing.
 *
 * POST /api/intake/submit - Submit wizard and run eligibility
 * POST /api/intake/save - Save wizard progress (auto-save)
 * POST /api/intake/resume - Resume saved application
 */

import { Router } from 'express';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { repositories } from '../../runtime/repositories.js';
import {
  getEligibilityService,
  type NemaEligibilityContext,
  type NemaRule,
  type Program,
} from '../eligibility/index.js';

export const intakeRouter = Router();

// =============================================================================
// Request Schemas
// =============================================================================

const IntakeSubmissionSchema = z.object({
  // Contact Info
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email().optional().or(z.literal('')),
  phone_number: z.string().min(1),
  preferred_contact_method: z.enum(['phone', 'text', 'email']).default('phone'),
  language_preference: z.string().default('english'),

  // Household Info
  household_size: z.number().int().min(1).default(1),
  damaged_address_street: z.string().min(1),
  damaged_address_city: z.string().min(1),
  damaged_address_county: z.string().min(1),
  damaged_address_state: z.string().default('NC'),
  damaged_address_zip: z.string().min(5),
  owns_or_rents: z.enum(['own', 'rent', 'living_with_others', 'homeless_before_disaster']).default('own'),
  is_primary_residence: z.boolean().default(true),

  // Damage Assessment
  damage_level: z.enum(['none', 'minor', 'major', 'destroyed']).default('none'),
  home_habitable: z.boolean().default(true),
  is_displaced: z.boolean().default(false),
  damage_description: z.string().optional(),

  // Income & Benefits
  pre_disaster_annual_income: z.number().default(0),
  receives_snap: z.boolean().default(false),
  receives_tanf: z.boolean().default(false),
  receives_ssi: z.boolean().default(false),
  has_homeowners_insurance: z.boolean().default(false),
  has_flood_insurance: z.boolean().default(false),
  insurance_claim_filed: z.boolean().default(false),

  // Individual Info
  citizenship_status: z.enum(['us_citizen', 'permanent_resident', 'qualified_alien', 'other', 'decline_to_answer']).default('us_citizen'),
  is_veteran: z.boolean().default(false),
  has_disability: z.boolean().default(false),

  // Disaster Info
  disaster_event_id: z.string().uuid(),
});

const SaveProgressSchema = z.object({
  application_id: z.string().uuid().optional(),
  current_step: z.string(),
  form_data: z.record(z.any()),
  phone_number: z.string().min(1), // For resume lookup
});

const ResumeSchema = z.object({
  phone_number: z.string().min(1),
  last_name: z.string().min(1),
});

// =============================================================================
// Routes
// =============================================================================

/**
 * Submit intake wizard and run eligibility determination.
 * Creates survivor, household, and runs eligibility for all programs.
 */
intakeRouter.post('/intake/submit', async (req, res, next) => {
  try {
    const data = IntakeSubmissionSchema.parse(req.body);

    // Verify disaster exists and is active
    const disaster = await repositories.disasterevent.findById(data.disaster_event_id);
    if (!disaster) {
      return res.status(404).json({ error: 'Disaster event not found' });
    }
    if (disaster.state !== 'intake_open') {
      return res.status(400).json({ error: `Intake is not currently open for this disaster (state: ${disaster.state})` });
    }

    // Map wizard language preference to schema enum
    const languageMap: Record<string, 'english' | 'spanish' | 'other'> = {
      english: 'english',
      spanish: 'spanish',
    };
    const preferredLanguage = languageMap[data.language_preference] || 'other';

    // Map wizard contact method to schema enum
    const contactMap: Record<string, 'phone' | 'text' | 'email'> = {
      phone: 'phone',
      text: 'text',
      email: 'email',
    };
    const preferredContact = contactMap[data.preferred_contact_method] || 'phone';

    // Create survivor record
    const survivor = await repositories.survivor.create({
      disaster_event_id: data.disaster_event_id,
      first_name: data.first_name,
      last_name: data.last_name,
      date_of_birth: '1980-01-01', // Placeholder - wizard doesn't collect DOB
      email: data.email || undefined,
      phone_primary: data.phone_number,
      preferred_language: preferredLanguage,
      preferred_contact: preferredContact,
      citizenship_status: data.citizenship_status,
      is_head_of_household: true, // First survivor is head of household
      is_veteran: data.is_veteran,
      has_disability: data.has_disability,
    });

    // Generate household number
    const householdNumber = `HH-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Combine address into single string
    const damagedAddress = `${data.damaged_address_street}, ${data.damaged_address_city}, ${data.damaged_address_state} ${data.damaged_address_zip}`;

    // Create household record
    const household = await repositories.survivorhousehold.create({
      disaster_event_id: data.disaster_event_id,
      household_number: householdNumber,
      head_survivor_id: survivor.id,
      household_size: data.household_size,
      damaged_address: damagedAddress,
      damaged_address_county: data.damaged_address_county,
      damaged_address_state: data.damaged_address_state,
      damaged_address_zip: data.damaged_address_zip,
      owns_or_rents: data.owns_or_rents,
      damage_level: data.damage_level,
      home_habitable: data.home_habitable,
      is_displaced: data.is_displaced,
      pre_disaster_annual_income: data.pre_disaster_annual_income.toString(),
      receives_snap: data.receives_snap,
      receives_tanf: data.receives_tanf,
      receives_ssi: data.receives_ssi,
      has_homeowners_insurance: data.has_homeowners_insurance,
      has_flood_insurance: data.has_flood_insurance,
      insurance_claim_filed: data.insurance_claim_filed,
      consent_share_information: true, // Implicit consent by submitting
      status: 'submitted',
    });

    // Generate application number, confirmation code, and verification code
    const confirmationCode = generateConfirmationCode();
    const applicationNumber = `APP-${Date.now()}`;
    const verificationCode = Math.random().toString(36).substr(2, 8).toUpperCase();

    // Map language for intake application
    const languageUsed: 'english' | 'spanish' = data.language_preference === 'spanish' ? 'spanish' : 'english';

    // Create intake application record with ALL required fields
    const application = await repositories.intakeapplication.create({
      disaster_event_id: data.disaster_event_id,
      survivor_household_id: household.id,
      application_number: applicationNumber,
      verification_code: verificationCode,
      phone_number: data.phone_number,
      current_section: 'review', // Valid enum value
      current_step: 5,
      completed_sections: ['contact', 'household', 'damage', 'income', 'review'],
      answers: data,
      started_at: new Date().toISOString(),
      submitted_at: new Date().toISOString(),
      language_used: languageUsed,
      status: 'submitted',
    });

    // Run eligibility determination
    const eligibilityResult = await runEligibility(
      data.disaster_event_id,
      household.id,
      survivor.id,
      disaster
    );

    res.json({
      success: true,
      application_id: application.confirmation_code,
      survivor_id: survivor.id,
      household_id: household.id,
      eligibility: eligibilityResult,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Save wizard progress (auto-save).
 */
intakeRouter.post('/intake/save', async (req, res, next) => {
  try {
    const data = SaveProgressSchema.parse(req.body);

    if (data.application_id) {
      // Update existing application
      const existing = await repositories.intakeapplication.findById(data.application_id);
      if (!existing) {
        return res.status(404).json({ error: 'Application not found' });
      }

      await repositories.intakeapplication.update(data.application_id, {
        current_section: data.current_step,
        answers: data.form_data,
        saved_at: new Date().toISOString(),
      });

      res.json({ success: true, application_id: data.application_id });
    } else {
      // Create new draft application
      // First, find or create a placeholder disaster for draft
      const activeDisasters = await repositories.disasterevent.findAll({
        filters: { status: 'intake_open' },
      });

      if (activeDisasters.data.length === 0) {
        return res.status(400).json({ error: 'No active disasters accepting applications' });
      }

      const application = await repositories.intakeapplication.create({
        disaster_event_id: activeDisasters.data[0].id,
        confirmation_code: generateConfirmationCode(),
        status: 'in_progress',
        current_section: data.current_step,
        answers: {
          ...data.form_data,
          phone_number: data.phone_number,
        },
        saved_at: new Date().toISOString(),
      });

      res.json({ success: true, application_id: application.id });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * Resume a saved application.
 */
intakeRouter.post('/intake/resume', async (req, res, next) => {
  try {
    const data = ResumeSchema.parse(req.body);

    // Find application by phone and last name
    const applications = await repositories.intakeapplication.findAll({
      filters: { status: 'in_progress' },
    });

    const matching = applications.data.find((app) => {
      const answers = app.answers as Record<string, any>;
      return (
        answers?.phone_number === data.phone_number &&
        answers?.last_name?.toLowerCase() === data.last_name.toLowerCase()
      );
    });

    if (!matching) {
      return res.status(404).json({ error: 'No matching application found' });
    }

    res.json({
      success: true,
      application_id: matching.id,
      current_step: matching.current_section,
      form_data: matching.answers,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Check application status.
 */
intakeRouter.get('/intake/status/:confirmationCode', async (req, res, next) => {
  try {
    const applications = await repositories.intakeapplication.findAll({});

    const application = applications.data.find(
      (app) => app.confirmation_code === req.params.confirmationCode
    );

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Get eligibility results if submitted
    let eligibility = null;
    if (application.status === 'submitted' && application.survivor_household_id) {
      const determinations = await repositories.eligibilitydetermination.findAll({
        filters: { survivor_household_id: application.survivor_household_id },
      });
      eligibility = await formatEligibilityResults(determinations.data);
    }

    res.json({
      success: true,
      status: application.status,
      submitted_at: application.submitted_at,
      eligibility,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// Helper Functions
// =============================================================================

function generateConfirmationCode(): string {
  // Generate a user-friendly confirmation code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `NEMA-${code}`;
}

async function runEligibility(
  disasterEventId: string,
  householdId: string,
  survivorId: string,
  disaster: any
) {
  // Fetch household
  const household = await repositories.survivorhousehold.findById(householdId);
  if (!household) {
    throw new Error('Household not found');
  }

  // Fetch survivor
  const survivor = await repositories.survivor.findById(survivorId);
  if (!survivor) {
    throw new Error('Survivor not found');
  }

  // Fetch previous assistance
  const assistanceResult = await repositories.assistance.findAll({
    filters: { survivor_household_id: householdId },
  });
  const previousAssistance = assistanceResult.data;

  // Fetch active programs for this disaster
  const disasterPrograms = await repositories.disasterprogram.findAll({
    filters: { disaster_event_id: disasterEventId, is_active: true },
  });

  // Fetch program details
  const programsResult = await repositories.program.findAll({
    filters: { is_active: true },
  });
  const activePrograms = programsResult.data.filter((p) =>
    disasterPrograms.data.some((dp) => dp.program_id === p.id)
  );

  // Fetch all eligibility rules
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
        program_id: r.program_id,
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
      program_type: '',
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
      disaster_event_id: disasterEventId,
      survivor_household_id: householdId,
      survivor_id: survivorId,
      program_id: programResult.program_id,
      determination_number: `DET-${Date.now()}-${programResult.program_code}`,
      status: programResult.outcome,
      determination_method: 'automated',
      rule_results: programResult.rule_results,
      eligibility_reasons: programResult.denial_reasons,
      estimated_benefit_amount: programResult.estimated_benefit?.toString(),
      dob_offset_amount: programResult.dob_offset?.toString(),
      net_benefit_amount: programResult.net_benefit?.toString(),
      determined_at: new Date().toISOString(),
      next_steps: programResult.next_steps,
    });
  }

  // Format results for UI
  return formatEligibilityResultsFromEngine(result, activePrograms);
}

function formatEligibilityResultsFromEngine(result: any, programs: any[]) {
  return result.programs.map((pr: any) => {
    const program = programs.find((p) => p.id === pr.program_id);

    // Ensure eligibility_reasons is always an array
    let reasons: string[] = [];
    let nextSteps: string[] = [];
    const ruleResults = Array.isArray(pr.rule_results) ? pr.rule_results : [];

    if (pr.outcome === 'eligible') {
      // For eligible programs, show WHY they qualified (rule success messages)
      // RuleResult has a 'message' field that contains success_message when passed
      const successReasons = ruleResults
        .filter((r: any) => r.passed && r.message)
        .map((r: any) => r.message)
        .filter(Boolean);

      if (successReasons.length > 0) {
        reasons = successReasons;
      } else {
        // Fallback to generic reason if no success messages defined
        reasons = ['Meets all eligibility requirements'];
      }

      // Capture next steps separately
      if (Array.isArray(pr.next_steps)) {
        nextSteps = pr.next_steps;
      } else if (typeof pr.next_steps === 'string' && pr.next_steps) {
        nextSteps = [pr.next_steps];
      }
    } else {
      // For ineligible/pending, show denial reasons
      if (Array.isArray(pr.denial_reasons)) {
        reasons = pr.denial_reasons;
      } else if (typeof pr.denial_reasons === 'string' && pr.denial_reasons) {
        reasons = [pr.denial_reasons];
      } else {
        // Build reasons from failed rule results
        const failReasons = ruleResults
          .filter((r: any) => !r.passed)
          .map((r: any) => r.failure_message || r.rule_name)
          .filter(Boolean);
        reasons = failReasons.length > 0 ? failReasons : ['Does not meet eligibility requirements'];
      }
    }

    return {
      id: pr.program_id,
      name: program?.name || pr.program_code,
      description: program?.description || '',
      program_type: program?.program_type || 'other',
      administering_agency: program?.administering_agency,
      max_benefit_amount: pr.estimated_benefit,
      application_url: program?.external_application_url,
      eligibility_status: mapOutcome(pr.outcome),
      eligibility_reasons: reasons,
      next_steps: nextSteps.length > 0 ? nextSteps : undefined,
    };
  });
}

async function formatEligibilityResults(determinations: any[]) {
  const results = [];

  for (const det of determinations) {
    const program = await repositories.program.findById(det.program_id);
    results.push({
      id: det.program_id,
      name: program?.name || 'Unknown Program',
      description: program?.description || '',
      program_type: program?.program_type || 'other',
      max_benefit_amount: det.net_benefit_amount ? Number(det.net_benefit_amount) : undefined,
      application_url: program?.application_url,
      eligibility_status: mapOutcome(det.status),
      eligibility_reasons: det.eligibility_reasons,
    });
  }

  return results;
}

function mapOutcome(outcome: string): 'eligible' | 'may_qualify' | 'not_eligible' {
  switch (outcome) {
    case 'eligible':
      return 'eligible';
    case 'ineligible':
      return 'not_eligible';
    case 'pending_info':
    case 'pending_review':
      return 'may_qualify';
    default:
      return 'not_eligible';
  }
}
