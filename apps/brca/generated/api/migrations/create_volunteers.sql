
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS volunteers CASCADE;

CREATE TABLE volunteers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
volunteer_number VARCHAR(255) NOT NULL,
volunteer_type VARCHAR(50) CHECK (volunteer_type IN ('foster_grandparent_program', 'scsep', 'head_start_parent', 'general_volunteer')) NOT NULL,
application_date DATE NOT NULL,
start_date DATE,
end_date DATE,
status VARCHAR(50) CHECK (status IN ('applied', 'background_check_pending', 'training', 'active', 'inactive_temporary', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated')) NOT NULL,
background_check_status VARCHAR(50) CHECK (background_check_status IN ('not_started', 'pending', 'cleared', 'concerns', 'failed')) NOT NULL,
background_check_date DATE,
background_check_expiration DATE,
skills_interests TEXT[],
availability JSONB,
placements TEXT[],
training_completed TEXT[],
required_training_complete BOOLEAN,
hours_summary JSONB,
stipend_eligible BOOLEAN NOT NULL,
stipend_amount_monthly TEXT,
hourly_wage TEXT,
recognition_awards TEXT[],
exit_reason VARCHAR(50) CHECK (exit_reason IN ('program_completed', 'moved_away', 'health_reasons', 'schedule_conflict', 'found_employment', 'personal_reasons', 'deceased', 'policy_violation')),
exit_notes TEXT,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('applied', 'background_check_pending', 'training', 'active', 'inactive_temporary', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_volunteers_deleted ON volunteers(deleted_at) WHERE deleted_at IS NULL;
