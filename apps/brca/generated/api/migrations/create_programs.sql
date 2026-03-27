
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS programs CASCADE;

CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
program_code VARCHAR(255) NOT NULL,
name VARCHAR(255) NOT NULL,
description TEXT NOT NULL,
program_type VARCHAR(50) CHECK (program_type IN ('head_start', 'early_head_start', 'nc_prek', 'daycare', 'csbg', 'energy_assistance', 'weatherization', 'senior_meals_home', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_fgp', 'volunteer_scsep')) NOT NULL,
category VARCHAR(50) CHECK (category IN ('early_childhood', 'energy', 'housing', 'senior_services', 'case_management', 'volunteer')) NOT NULL,
eligibility_summary TEXT NOT NULL,
applies_to VARCHAR(50) CHECK (applies_to IN ('household', 'person')) NOT NULL,
person_role_filter TEXT[],
funding_source VARCHAR(50) CHECK (funding_source IN ('federal_head_start', 'nc_prek', 'csbg', 'liheap', 'weatherization_doe', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay', 'other')) NOT NULL,
application_period VARCHAR(50) CHECK (application_period IN ('year_round', 'seasonal', 'waitlist_only')) NOT NULL,
application_open_date DATE,
application_close_date DATE,
max_enrollment INTEGER,
current_enrollment INTEGER,
waitlist_enabled BOOLEAN NOT NULL,
required_documents TEXT[],
income_limit_fpl_percent INTEGER,
categorical_eligibility TEXT[],
is_active BOOLEAN NOT NULL,
status VARCHAR(50) CHECK (status IN ('active', 'suspended', 'discontinued')) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('active', 'suspended', 'discontinued')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_programs_deleted ON programs(deleted_at) WHERE deleted_at IS NULL;
