
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS eligibilitydeterminations CASCADE;

CREATE TABLE eligibilitydeterminations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
disaster_event_id UUID NOT NULL,
survivor_household_id UUID NOT NULL,
survivor_id UUID,
program_id UUID NOT NULL,
intake_application_id UUID,
determination_number VARCHAR(255) NOT NULL,
status VARCHAR(50) CHECK (status IN ('eligible', 'not_eligible', 'conditionally_eligible', 'needs_info', 'pending_review')) NOT NULL,
determination_method VARCHAR(50) CHECK (determination_method IN ('automated', 'manual_override', 'staff_review')) NOT NULL,
categorical_basis VARCHAR(255),
income_as_fpl_percent TEXT,
rule_results TEXT,
eligibility_reasons TEXT[],
estimated_benefit_amount TEXT,
dob_offset_amount TEXT,
net_benefit_amount TEXT,
determined_at TIMESTAMP NOT NULL,
determined_by VARCHAR(255),
override_reason TEXT,
expiration_date DATE,
next_steps TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_eligibilitydeterminations_deleted ON eligibilitydeterminations(deleted_at) WHERE deleted_at IS NULL;
