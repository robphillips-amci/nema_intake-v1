
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS applications CASCADE;

CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
application_number VARCHAR(255) NOT NULL,
application_date DATE NOT NULL,
application_method VARCHAR(50) CHECK (application_method IN ('in_person', 'kiosk', 'online_portal', 'phone', 'mail')) NOT NULL,
programs_requested TEXT[] NOT NULL,
priority_score INTEGER,
homeless_points INTEGER,
foster_child_points INTEGER,
working_parent_points INTEGER,
over_income_points INTEGER,
referral_source VARCHAR(255),
status VARCHAR(50) CHECK (status IN ('draft', 'submitted', 'under_review', 'documents_needed', 'eligibility_determined', 'approved', 'denied', 'withdrawn')) NOT NULL,
submission_complete BOOLEAN NOT NULL,
reviewed_by VARCHAR(255),
reviewed_date DATE,
determination_date DATE,
determination_letter_sent BOOLEAN,
determination_letter_sent_date DATE,
notes TEXT,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('draft', 'submitted', 'under_review', 'documents_needed', 'eligibility_determined', 'approved', 'denied', 'withdrawn')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_applications_deleted ON applications(deleted_at) WHERE deleted_at IS NULL;
