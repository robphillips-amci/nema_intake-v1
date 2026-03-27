
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS programs CASCADE;

CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
program_code VARCHAR(255) NOT NULL,
name VARCHAR(255) NOT NULL,
description TEXT NOT NULL,
program_type VARCHAR(50) CHECK (program_type IN ('fema_ihp_housing', 'fema_ihp_ona', 'sba_disaster_loan', 'red_cross', 'state_grant', 'county_grant', 'nonprofit', 'utility_assistance', 'crisis_counseling', 'legal_services', 'case_management')) NOT NULL,
category VARCHAR(50) CHECK (category IN ('housing', 'personal_property', 'financial', 'health', 'employment', 'services')) NOT NULL,
administering_agency VARCHAR(255) NOT NULL,
is_federal BOOLEAN NOT NULL,
requires_fema_registration BOOLEAN,
external_application_url VARCHAR(255),
external_application_instructions TEXT,
can_apply_internally BOOLEAN NOT NULL,
eligibility_summary TEXT NOT NULL,
applies_to VARCHAR(50) CHECK (applies_to IN ('household', 'individual')) NOT NULL,
assistance_type VARCHAR(50) CHECK (assistance_type IN ('cash_grant', 'loan', 'services', 'temporary_housing', 'home_repair', 'personal_property_replacement')) NOT NULL,
max_benefit_amount TEXT,
requires_citizenship BOOLEAN NOT NULL,
income_limit_fpl_percent INTEGER,
dob_category VARCHAR(50) CHECK (dob_category IN ('fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt')) NOT NULL,
priority_order INTEGER NOT NULL,
is_active BOOLEAN NOT NULL,
status VARCHAR(50) CHECK (status IN ('active', 'suspended', 'discontinued')) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'suspended', 'discontinued')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_programs_deleted ON programs(deleted_at) WHERE deleted_at IS NULL;
