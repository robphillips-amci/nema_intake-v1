/**
 * NEMA Seed Data - Disaster Event
 *
 * Creates a test disaster event for development/testing.
 * Run with: npx tsx custom/seeds/disaster.ts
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

// Test disaster event - Hurricane Helene
const disasterEvent = {
  id: uuid(),
  disaster_number: 'DR-4806-NC',
  disaster_name: 'Hurricane Helene',
  disaster_type: 'hurricane',
  state_abbr: 'NC',
  declared_counties: [
    'Avery',
    'Buncombe',
    'Burke',
    'Caldwell',
    'Catawba',
    'Clay',
    'Cleveland',
    'Graham',
    'Haywood',
    'Henderson',
    'Jackson',
    'Macon',
    'Madison',
    'McDowell',
    'Mitchell',
    'Polk',
    'Rutherford',
    'Swain',
    'Transylvania',
    'Watauga',
    'Yancey',
  ],
  declaration_date: '2024-09-28',
  incident_period_start: '2024-09-25',
  incident_period_end: null,
  intake_open_date: '2024-09-28',
  intake_close_date: null,
  fema_ia_available: true,
  sba_loans_available: true,
  welcome_message:
    'North Carolina residents affected by Hurricane Helene may be eligible for disaster assistance. Complete this short questionnaire to see what programs you may qualify for.',
  contact_phone: '1-800-555-NEMA',
  drc_locations: null,
  is_active: true,
  state: 'intake_open',
};

async function seed() {
  console.log('🌱 Seeding NEMA disaster event...\n');

  try {
    // Check if disaster already exists
    const existing = await pool.query(
      `SELECT id FROM disasterevents WHERE disaster_number = $1 LIMIT 1`,
      [disasterEvent.disaster_number]
    );

    if (existing.rows.length > 0) {
      // Update existing disaster to ensure is_active = true
      await pool.query(
        `UPDATE disasterevents SET is_active = true, state = 'intake_open' WHERE disaster_number = $1`,
        [disasterEvent.disaster_number]
      );
      console.log(`✓ Updated existing disaster ${disasterEvent.disaster_number} to active`);
      console.log(`  ID: ${existing.rows[0].id}`);
    } else {
      // Insert new disaster
      await pool.query(
        `INSERT INTO disasterevents (
          id, disaster_number, disaster_name, disaster_type, state_abbr,
          declared_counties, declaration_date, incident_period_start, incident_period_end,
          intake_open_date, intake_close_date, fema_ia_available, sba_loans_available,
          welcome_message, contact_phone, drc_locations, is_active, state,
          created_at, updated_at, version
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18,
          NOW(), NOW(), 1
        )`,
        [
          disasterEvent.id,
          disasterEvent.disaster_number,
          disasterEvent.disaster_name,
          disasterEvent.disaster_type,
          disasterEvent.state_abbr,
          disasterEvent.declared_counties,
          disasterEvent.declaration_date,
          disasterEvent.incident_period_start,
          disasterEvent.incident_period_end,
          disasterEvent.intake_open_date,
          disasterEvent.intake_close_date,
          disasterEvent.fema_ia_available,
          disasterEvent.sba_loans_available,
          disasterEvent.welcome_message,
          disasterEvent.contact_phone,
          disasterEvent.drc_locations,
          disasterEvent.is_active,
          disasterEvent.state,
        ]
      );
      console.log(`✓ Created disaster ${disasterEvent.disaster_number}: ${disasterEvent.disaster_name}`);
      console.log(`  ID: ${disasterEvent.id}`);
    }

    console.log('\n✅ Disaster seed complete!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

seed().catch(() => process.exit(1));
