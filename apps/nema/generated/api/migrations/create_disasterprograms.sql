
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS disasterprograms CASCADE;

CREATE TABLE disasterprograms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
disaster_event_id UUID NOT NULL,
program_id UUID NOT NULL,
is_active BOOLEAN NOT NULL,
custom_eligibility_rules TEXT,
funding_available TEXT,
funding_used TEXT,
max_applications INTEGER,
current_applications INTEGER,
priority_order INTEGER NOT NULL,
custom_instructions TEXT,
application_deadline DATE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_disasterprograms_deleted ON disasterprograms(deleted_at) WHERE deleted_at IS NULL;
