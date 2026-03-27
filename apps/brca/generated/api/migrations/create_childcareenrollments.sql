
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS childcareenrollments CASCADE;

CREATE TABLE childcareenrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
child_id VARCHAR(255) NOT NULL,
program_specific_type VARCHAR(50) CHECK (program_specific_type IN ('head_start', 'early_head_start', 'nc_pre_k', 'licensed_daycare')) NOT NULL,
funded_slot_type VARCHAR(50) CHECK (funded_slot_type IN ('head_start_100', 'early_head_start_100', 'nc_pre_k_state', 'head_start_10_over_income', 'private_pay', 'blended')) NOT NULL,
classroom_id VARCHAR(255),
classroom_name VARCHAR(255),
primary_teacher VARCHAR(255),
schedule JSONB,
transportation JSONB,
authorized_pickups TEXT[],
special_needs JSONB,
allergies TEXT[],
dietary_restrictions TEXT[],
health_requirements_met JSONB,
consents JSONB,
parent_engagement JSONB,
child_outcomes JSONB,
attendance_summary JSONB,
meals_summary JSONB,
tuition_amount_monthly TEXT,
tuition_payment_status VARCHAR(50) CHECK (tuition_payment_status IN ('not_applicable', 'current', 'past_due', 'payment_plan')),
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('waitlisted', 'enrolled', 'active', 'inactive_summer_break', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_childcareenrollments_deleted ON childcareenrollments(deleted_at) WHERE deleted_at IS NULL;
