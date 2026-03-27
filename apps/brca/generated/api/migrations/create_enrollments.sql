
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS enrollments CASCADE;

CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
enrollment_number VARCHAR(255) NOT NULL,
program_type VARCHAR(50) CHECK (program_type IN ('head_start', 'early_head_start', 'nc_pre_k', 'daycare', 'csbg_case_management', 'energy_assistance', 'weatherization', 'senior_meals_home_delivered', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_foster_grandparent', 'volunteer_scsep')) NOT NULL,
program_year VARCHAR(255) NOT NULL,
funding_source VARCHAR(50) CHECK (funding_source IN ('federal_head_start', 'nc_pre_k', 'csbg', 'liheap', 'weatherization_doe', 'weatherization_liheap', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay')) NOT NULL,
start_date DATE NOT NULL,
end_date DATE,
planned_end_date DATE,
status VARCHAR(50) CHECK (status IN ('waitlisted', 'enrolled', 'active', 'inactive', 'completed', 'withdrawn', 'terminated')) NOT NULL,
waitlist_date DATE,
waitlist_rank INTEGER,
enrollment_reason TEXT,
exit_reason VARCHAR(50) CHECK (exit_reason IN ('program_completed', 'moved_out_of_area', 'family_request', 'enrolled_in_school', 'over_income', 'attendance_issues', 'behavior_issues', 'deceased', 'other')),
exit_reason_detail TEXT,
milestones TEXT[],
recertification_due_date DATE,
recertification_status VARCHAR(50) CHECK (recertification_status IN ('current', 'due_soon', 'overdue', 'in_progress')),
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('waitlisted', 'enrolled', 'active', 'inactive', 'completed', 'withdrawn', 'terminated')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_enrollments_deleted ON enrollments(deleted_at) WHERE deleted_at IS NULL;
