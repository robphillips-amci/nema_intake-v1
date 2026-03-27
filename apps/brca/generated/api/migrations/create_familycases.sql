
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS familycases CASCADE;

CREATE TABLE familycases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
case_number VARCHAR(255) NOT NULL,
case_type VARCHAR(50) CHECK (case_type IN ('comprehensive_case_management', 'emergency_assistance', 'employment_services', 'education_support', 'housing_counseling', 'crisis_intervention')) NOT NULL,
open_date DATE NOT NULL,
close_date DATE,
status VARCHAR(50) CHECK (status IN ('intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive')) NOT NULL,
presenting_needs TEXT[],
initial_assessment_date DATE,
initial_assessment_notes TEXT,
family_strengths TEXT,
barriers TEXT[],
goals TEXT[],
baseline_snapshot JSONB,
outcomes_achieved TEXT[],
last_contact_date DATE,
contact_frequency VARCHAR(50) CHECK (contact_frequency IN ('weekly', 'bi_weekly', 'monthly', 'quarterly', 'as_needed')),
next_scheduled_contact DATE,
closure_reason VARCHAR(50) CHECK (closure_reason IN ('goals_achieved', 'moved_out_of_area', 'no_longer_eligible', 'client_unresponsive', 'client_declined_services', 'referred_to_other_agency')),
closure_notes TEXT,
follow_up_date DATE,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_familycases_deleted ON familycases(deleted_at) WHERE deleted_at IS NULL;
