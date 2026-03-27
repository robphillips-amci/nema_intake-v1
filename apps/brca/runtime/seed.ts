// Seed script for loading programs and eligibility rules
import { createPool } from './database.js';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuid } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface SeedProgram {
  program_code: string;
  name: string;
  description: string;
  program_type: string;
  category: string;
  eligibility_summary: string;
  applies_to: string;
  person_role_filter?: string[];
  funding_source: string;
  application_period: string;
  application_open_date?: string;
  application_close_date?: string;
  waitlist_enabled: boolean;
  required_documents?: string[];
  income_limit_fpl_percent?: number | null;
  categorical_eligibility?: string[];
  counties_served?: string[];
  is_active: boolean;
}

interface SeedRule {
  rule_code: string;
  name: string;
  description: string;
  program_code: string;
  rule_type: string;
  applies_to: string;
  field_path: string;
  operator: string;
  value?: string;
  values?: string[];
  rule_logic: string;
  failure_message: string;
  success_message: string;
  priority_order: number;
}

interface SeedData {
  programs: SeedProgram[];
  eligibility_rules: SeedRule[];
}

export async function seed() {
  const pool = createPool();
  const schema = process.env.DB_SCHEMA || 'brca';

  console.log('🌱 Seeding database...\n');

  try {
    // Load seed data
    const seedPath = join(__dirname, '../seed/programs-and-rules.json');
    const seedContent = await readFile(seedPath, 'utf-8');
    const seedData: SeedData = JSON.parse(seedContent);

    // Track program_code -> id mapping
    const programIdMap = new Map<string, string>();

    // Check if programs already exist
    const existingPrograms = await pool.query(`SELECT program_code FROM ${schema}.programs`);
    const existingCodes = new Set(existingPrograms.rows.map(r => r.program_code));

    // Insert programs
    console.log('📦 Seeding programs...');
    for (const program of seedData.programs) {
      if (existingCodes.has(program.program_code)) {
        // Get existing ID
        const existing = await pool.query(
          `SELECT id FROM ${schema}.programs WHERE program_code = $1`,
          [program.program_code]
        );
        programIdMap.set(program.program_code, existing.rows[0].id);
        console.log(`   ⏭️  ${program.program_code} (already exists)`);
        continue;
      }

      const id = uuid();
      programIdMap.set(program.program_code, id);

      await pool.query(`
        INSERT INTO ${schema}.programs (
          id, program_code, name, description, program_type, category,
          eligibility_summary, applies_to, person_role_filter, funding_source,
          application_period, application_open_date, application_close_date,
          waitlist_enabled, required_documents, income_limit_fpl_percent,
          categorical_eligibility, is_active, status, state,
          created_at, updated_at, version
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, NOW(), NOW(), 1)
      `, [
        id,
        program.program_code,
        program.name,
        program.description,
        program.program_type,
        program.category,
        program.eligibility_summary,
        program.applies_to,
        program.person_role_filter || [],
        program.funding_source,
        program.application_period,
        program.application_open_date || null,
        program.application_close_date || null,
        program.waitlist_enabled,
        program.required_documents || [],
        program.income_limit_fpl_percent,
        program.categorical_eligibility || [],
        program.is_active,
        'active',
        'active'
      ]);

      console.log(`   ✅ ${program.program_code} - ${program.name}`);
    }

    // Check if rules already exist
    const existingRules = await pool.query(`SELECT rule_code FROM ${schema}.eligibilityrules`);
    const existingRuleCodes = new Set(existingRules.rows.map(r => r.rule_code));

    // Insert eligibility rules
    console.log('\n📋 Seeding eligibility rules...');
    for (const rule of seedData.eligibility_rules) {
      if (existingRuleCodes.has(rule.rule_code)) {
        console.log(`   ⏭️  ${rule.rule_code} (already exists)`);
        continue;
      }

      const programId = programIdMap.get(rule.program_code);
      if (!programId) {
        console.log(`   ⚠️  ${rule.rule_code} - Unknown program: ${rule.program_code}`);
        continue;
      }

      await pool.query(`
        INSERT INTO ${schema}.eligibilityrules (
          id, rule_code, name, description, program_id, rule_type,
          applies_to, field_path, operator, value, values, rule_logic,
          failure_message, success_message, priority_order, is_active,
          created_at, updated_at, version
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW(), NOW(), 1)
      `, [
        uuid(),
        rule.rule_code,
        rule.name,
        rule.description,
        programId,
        rule.rule_type,
        rule.applies_to,
        rule.field_path,
        rule.operator,
        rule.value || null,
        rule.values || null,
        rule.rule_logic,
        rule.failure_message,
        rule.success_message,
        rule.priority_order,
        true
      ]);

      console.log(`   ✅ ${rule.rule_code} - ${rule.name}`);
    }

    console.log('\n🎉 Seeding complete!');
    console.log(`   Programs: ${seedData.programs.length}`);
    console.log(`   Rules: ${seedData.eligibility_rules.length}`);

  } finally {
    await pool.end();
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('❌ Seed failed:', err);
      process.exit(1);
    });
}
