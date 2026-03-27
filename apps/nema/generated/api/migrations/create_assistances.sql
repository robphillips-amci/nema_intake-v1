
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS assistances CASCADE;

CREATE TABLE assistances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
disaster_event_id UUID NOT NULL,
survivor_household_id UUID NOT NULL,
program_id UUID NOT NULL,
eligibility_determination_id UUID,
assistance_number VARCHAR(255) NOT NULL,
external_reference VARCHAR(255),
status VARCHAR(50) CHECK (status IN ('referred', 'applied', 'approved', 'pending', 'denied', 'partially_received', 'fully_received', 'returned')) NOT NULL,
assistance_type VARCHAR(50) CHECK (assistance_type IN ('housing_repair', 'housing_replacement', 'rental_assistance', 'personal_property', 'transportation', 'medical_dental', 'funeral', 'childcare', 'other_needs', 'loan', 'grant', 'services')) NOT NULL,
amount_approved TEXT,
amount_received TEXT,
approval_date DATE,
received_date DATE,
denial_reason TEXT,
dob_category VARCHAR(50) CHECK (dob_category IN ('fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt')) NOT NULL,
dob_purpose VARCHAR(50) CHECK (dob_purpose IN ('housing', 'personal_property', 'other_needs')) NOT NULL,
is_loan BOOLEAN NOT NULL,
loan_terms TEXT,
notes TEXT,
source VARCHAR(50) CHECK (source IN ('self_reported', 'system_generated', 'staff_entered', 'api_import')) NOT NULL,
verified BOOLEAN,
verified_by VARCHAR(255),
verified_date DATE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_assistances_deleted ON assistances(deleted_at) WHERE deleted_at IS NULL;
