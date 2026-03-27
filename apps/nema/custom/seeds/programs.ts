/**
 * NEMA Seed Data - Programs and Eligibility Rules
 *
 * Run with: npx tsx custom/seeds/programs.ts
 */

import * as dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createPool } from '@cohesive/db';

// Load env from app root
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../../.env') });
import { v4 as uuid } from 'uuid';

const pool = createPool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5433/cohesive',
  schema: 'nema',
});

// =============================================================================
// Programs
// =============================================================================

const programs = [
  {
    id: uuid(),
    program_code: 'FEMA_IHP_HOUSING',
    name: 'FEMA Individual & Households Program - Housing',
    description:
      'FEMA assistance for housing repair, replacement, or temporary rental assistance for disaster survivors.',
    program_type: 'fema_ihp_housing',
    category: 'housing',
    administering_agency: 'FEMA',
    is_federal: true,
    requires_fema_registration: true,
    can_apply_internally: false,
    external_application_url: 'https://www.disasterassistance.gov',
    eligibility_summary:
      'Must be in declared county, US citizen/qualified alien, primary residence damaged, not fully covered by insurance',
    applies_to: 'household',
    assistance_type: 'cash_grant',
    max_benefit_amount: 42500,
    requires_citizenship: true,
    dob_category: 'fema_ihp',
    priority_order: 1,
    is_active: true,
    state: 'active',
  },
  {
    id: uuid(),
    program_code: 'FEMA_IHP_ONA',
    name: 'FEMA Individual & Households Program - Other Needs',
    description:
      'FEMA assistance for personal property, medical, dental, funeral, and other disaster-related expenses.',
    program_type: 'fema_ihp_ona',
    category: 'personal_property',
    administering_agency: 'FEMA',
    is_federal: true,
    requires_fema_registration: true,
    can_apply_internally: false,
    external_application_url: 'https://www.disasterassistance.gov',
    eligibility_summary:
      'Must be in declared county, US citizen/qualified alien, have disaster-related expenses not covered by insurance',
    applies_to: 'household',
    assistance_type: 'cash_grant',
    max_benefit_amount: 42500,
    requires_citizenship: true,
    dob_category: 'fema_ihp',
    priority_order: 2,
    is_active: true,
    state: 'active',
  },
  {
    id: uuid(),
    program_code: 'SBA_DISASTER_LOAN',
    name: 'SBA Disaster Loan',
    description:
      'Low-interest loans from the Small Business Administration for homeowners, renters, and businesses.',
    program_type: 'sba_disaster_loan',
    category: 'financial',
    administering_agency: 'SBA',
    is_federal: true,
    requires_fema_registration: true,
    can_apply_internally: false,
    external_application_url: 'https://disasterloanassistance.sba.gov',
    eligibility_summary:
      'Must be in declared county, creditworthy, can demonstrate ability to repay',
    applies_to: 'household',
    assistance_type: 'loan',
    max_benefit_amount: 500000,
    requires_citizenship: true,
    dob_category: 'sba',
    priority_order: 3,
    is_active: true,
    state: 'active',
  },
  {
    id: uuid(),
    program_code: 'RED_CROSS',
    name: 'American Red Cross Disaster Relief',
    description:
      'Emergency assistance including shelter, food, health services, and comfort kits.',
    program_type: 'red_cross',
    category: 'services',
    administering_agency: 'American Red Cross',
    is_federal: false,
    requires_fema_registration: false,
    can_apply_internally: true,
    eligibility_summary:
      'Any disaster survivor in need, regardless of citizenship or insurance status',
    applies_to: 'household',
    assistance_type: 'services',
    requires_citizenship: false,
    dob_category: 'nonprofit',
    priority_order: 4,
    is_active: true,
    state: 'active',
  },
  {
    id: uuid(),
    program_code: 'CRISIS_COUNSELING',
    name: 'Crisis Counseling Program',
    description:
      'Free counseling services to help disaster survivors cope with stress and trauma.',
    program_type: 'crisis_counseling',
    category: 'health',
    administering_agency: 'SAMHSA/State',
    is_federal: true,
    requires_fema_registration: false,
    can_apply_internally: true,
    eligibility_summary: 'Any disaster survivor experiencing stress or trauma',
    applies_to: 'individual',
    assistance_type: 'services',
    requires_citizenship: false,
    dob_category: 'exempt',
    priority_order: 5,
    is_active: true,
    state: 'active',
  },
  {
    id: uuid(),
    program_code: 'STATE_GRANT',
    name: 'State Disaster Assistance Grant',
    description:
      'State-funded assistance for survivors who do not qualify for federal programs.',
    program_type: 'state_grant',
    category: 'financial',
    administering_agency: 'State Emergency Management',
    is_federal: false,
    requires_fema_registration: false,
    can_apply_internally: true,
    eligibility_summary:
      'State resident, in declared county, income below 200% FPL',
    applies_to: 'household',
    assistance_type: 'cash_grant',
    max_benefit_amount: 5000,
    requires_citizenship: false,
    income_limit_fpl_percent: 200,
    dob_category: 'state',
    priority_order: 6,
    is_active: true,
    state: 'active',
  },
];

// =============================================================================
// Eligibility Rules (per program)
// =============================================================================

function createRulesForProgram(programId: string, programCode: string) {
  const rules: any[] = [];
  let order = 1;

  // Common rule: Must be in declared county
  rules.push({
    id: uuid(),
    program_id: programId,
    rule_code: `${programCode}_COUNTY`,
    name: 'Declared County Requirement',
    description: 'Applicant must reside in a disaster-declared county',
    applies_to: 'household',
    field_path: 'household.damaged_address_county',
    operator: 'in_declared_county',
    rule_logic: 'must_pass',
    priority_order: order++,
    failure_message: 'Your county is not included in the disaster declaration',
    success_message: 'Your county is included in the disaster declaration',
    is_active: true,
  });

  // Program-specific rules
  if (programCode.startsWith('FEMA_')) {
    // Citizenship requirement
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_CITIZENSHIP`,
      name: 'Citizenship Requirement',
      description: 'Applicant must be US citizen, permanent resident, or qualified alien',
      applies_to: 'individual',
      field_path: 'survivor.citizenship_status',
      operator: 'citizenship_allows_federal',
      rule_logic: 'must_pass',
      priority_order: order++,
      failure_message: 'Federal programs require US citizenship, permanent residency, or qualified alien status',
      success_message: 'Citizenship status verified for federal program eligibility',
      is_active: true,
    });

    // FEMA availability
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_FEMA_AVAIL`,
      name: 'FEMA Availability',
      description: 'FEMA Individual Assistance must be available for this disaster',
      applies_to: 'disaster',
      field_path: 'disaster.fema_ia_available',
      operator: 'fema_available',
      rule_logic: 'must_pass',
      priority_order: order++,
      failure_message: 'FEMA Individual Assistance is not available for this disaster',
      success_message: 'FEMA Individual Assistance is available',
      is_active: true,
    });
  }

  if (programCode === 'FEMA_IHP_HOUSING') {
    // Must have damage
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_DAMAGE`,
      name: 'Housing Damage Requirement',
      description: 'Primary residence must have at least minor damage',
      applies_to: 'household',
      field_path: 'household.damage_level',
      operator: 'damage_level_at_least',
      value: 'minor',
      rule_logic: 'must_pass',
      priority_order: order++,
      failure_message: 'No verifiable damage to primary residence',
      success_message: 'Housing damage verified',
      is_active: true,
    });

    // Insurance gap (should pass - warning if no insurance claim)
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_INSURANCE`,
      name: 'Insurance Claim Filed',
      description: 'Insurance claim should be filed before FEMA assistance',
      applies_to: 'household',
      field_path: 'household.insurance_claim_filed',
      operator: 'is_true',
      rule_logic: 'should_pass',
      priority_order: order++,
      failure_message: 'Homeowners/flood insurance claim not yet filed - may delay FEMA assistance',
      success_message: 'Insurance claim has been filed',
      is_active: true,
    });
  }

  if (programCode === 'SBA_DISASTER_LOAN') {
    // SBA availability
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_SBA_AVAIL`,
      name: 'SBA Availability',
      description: 'SBA disaster loans must be available for this disaster',
      applies_to: 'disaster',
      field_path: 'disaster.sba_loans_available',
      operator: 'sba_available',
      rule_logic: 'must_pass',
      priority_order: order++,
      failure_message: 'SBA disaster loans are not available for this disaster',
      success_message: 'SBA disaster loans are available',
      is_active: true,
    });

    // Citizenship for SBA
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_CITIZENSHIP`,
      name: 'Citizenship Requirement',
      description: 'Applicant must be US citizen, permanent resident, or qualified alien',
      applies_to: 'individual',
      field_path: 'survivor.citizenship_status',
      operator: 'citizenship_allows_federal',
      rule_logic: 'must_pass',
      priority_order: order++,
      failure_message: 'SBA loans require US citizenship, permanent residency, or qualified alien status',
      success_message: 'Citizenship status verified for SBA eligibility',
      is_active: true,
    });
  }

  if (programCode === 'STATE_GRANT') {
    // Income requirement
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_INCOME`,
      name: 'Income Requirement',
      description: 'Household income must be at or below 200% of Federal Poverty Level',
      applies_to: 'household',
      field_path: 'computed.fpl_percent',
      operator: 'income_at_or_below_fpl_percent',
      value: '200',
      rule_logic: 'must_pass',
      priority_order: order++,
      failure_message: 'Household income exceeds 200% of Federal Poverty Level',
      success_message: 'Income verified below threshold',
      is_active: true,
    });

    // Categorical eligibility bonus (SNAP/TANF/SSI recipients auto-qualify)
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_CATEGORICAL`,
      name: 'Categorical Eligibility',
      description: 'SNAP, TANF, or SSI recipients automatically meet income requirements',
      applies_to: 'household',
      field_path: 'computed.has_categorical_eligibility',
      operator: 'has_categorical_eligibility',
      rule_logic: 'or_group_income',
      priority_order: order++,
      failure_message: 'Does not have categorical eligibility',
      success_message: 'Categorically eligible through public benefits',
      is_active: true,
    });
  }

  // Red Cross - minimal requirements
  if (programCode === 'RED_CROSS') {
    // Just need to be displaced or have damage
    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_NEED`,
      name: 'Demonstrated Need',
      description: 'Must have damage to residence or be displaced',
      applies_to: 'household',
      field_path: 'household.damage_level',
      operator: 'damage_level_at_least',
      value: 'minor',
      rule_logic: 'or_group_need',
      priority_order: order++,
      failure_message: 'No demonstrated housing impact',
      success_message: 'Housing damage verified',
      is_active: true,
    });

    rules.push({
      id: uuid(),
      program_id: programId,
      rule_code: `${programCode}_DISPLACED`,
      name: 'Displacement Status',
      description: 'Displaced from primary residence',
      applies_to: 'household',
      field_path: 'household.is_displaced',
      operator: 'is_displaced',
      rule_logic: 'or_group_need',
      priority_order: order++,
      failure_message: 'Not displaced',
      success_message: 'Verified as displaced',
      is_active: true,
    });
  }

  return rules;
}

// =============================================================================
// Seed Function
// =============================================================================

async function seed() {
  console.log('🌱 Seeding NEMA programs and rules...\n');

  try {
    // Insert programs
    console.log('📦 Inserting programs...');
    for (const program of programs) {
      await pool.query(
        `INSERT INTO programs (
          id, program_code, name, description, program_type, category,
          administering_agency, is_federal, requires_fema_registration,
          can_apply_internally, external_application_url, eligibility_summary,
          applies_to, assistance_type, max_benefit_amount, requires_citizenship,
          income_limit_fpl_percent, dob_category, priority_order, is_active, status, state,
          created_at, updated_at, version
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22,
          NOW(), NOW(), 1
        )
        ON CONFLICT (id) DO NOTHING`,
        [
          program.id,
          program.program_code,
          program.name,
          program.description,
          program.program_type,
          program.category,
          program.administering_agency,
          program.is_federal,
          program.requires_fema_registration,
          program.can_apply_internally,
          program.external_application_url ?? null,
          program.eligibility_summary,
          program.applies_to,
          program.assistance_type,
          program.max_benefit_amount ?? null,
          program.requires_citizenship,
          program.income_limit_fpl_percent ?? null,
          program.dob_category,
          program.priority_order,
          program.is_active,
          program.state, // status
          program.state, // state
        ]
      );
      console.log(`  ✓ ${program.program_code}: ${program.name}`);
    }

    // Insert eligibility rules
    console.log('\n📋 Inserting eligibility rules...');
    for (const program of programs) {
      const rules = createRulesForProgram(program.id, program.program_code);
      for (const rule of rules) {
        await pool.query(
          `INSERT INTO eligibilityrules (
            id, program_id, rule_code, name, description, applies_to,
            field_path, operator, value, value_min, value_max, values,
            rule_logic, priority_order, failure_message, success_message,
            is_active, created_at, updated_at, version
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
            NOW(), NOW(), 1
          )
          ON CONFLICT (id) DO NOTHING`,
          [
            rule.id,
            rule.program_id,
            rule.rule_code,
            rule.name,
            rule.description ?? null,
            rule.applies_to,
            rule.field_path,
            rule.operator,
            rule.value ?? null,
            rule.value_min ?? null,
            rule.value_max ?? null,
            rule.values ?? null,
            rule.rule_logic,
            rule.priority_order,
            rule.failure_message,
            rule.success_message,
            rule.is_active,
          ]
        );
        console.log(`  ✓ ${rule.rule_code}`);
      }
    }

    // Link programs to our test disaster event
    console.log('\n🔗 Linking programs to disaster event...');
    const disasterResult = await pool.query(
      `SELECT id FROM disasterevents WHERE disaster_number = 'DR-4806-NC' LIMIT 1`
    );

    if (disasterResult.rows.length > 0) {
      const disasterId = disasterResult.rows[0].id;
      for (const program of programs) {
        await pool.query(
          `INSERT INTO disasterprograms (
            id, disaster_event_id, program_id, is_active, priority_order,
            created_at, updated_at, version
          ) VALUES ($1, $2, $3, true, $4, NOW(), NOW(), 1)
          ON CONFLICT DO NOTHING`,
          [uuid(), disasterId, program.id, program.priority_order]
        );
        console.log(`  ✓ Linked ${program.program_code} to DR-4806-NC`);
      }
    } else {
      console.log('  ⚠ No disaster event found - run API to create one first');
    }

    console.log('\n✅ Seed complete!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

seed().catch(() => process.exit(1));
