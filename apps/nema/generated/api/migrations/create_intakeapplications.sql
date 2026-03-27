
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS intakeapplications CASCADE;

CREATE TABLE intakeapplications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
disaster_event_id UUID NOT NULL,
survivor_household_id UUID,
application_number VARCHAR(255) NOT NULL,
verification_code VARCHAR(255) NOT NULL,
phone_number VARCHAR(255) NOT NULL,
current_section VARCHAR(50) CHECK (current_section IN ('contact', 'household', 'members', 'income', 'damage', 'insurance', 'previous_assistance', 'review')) NOT NULL,
current_step INTEGER NOT NULL,
completed_sections TEXT[],
answers TEXT,
started_at TIMESTAMP NOT NULL,
last_saved_at TIMESTAMP,
submitted_at TIMESTAMP,
submission_ip VARCHAR(255),
device_type VARCHAR(50) CHECK (device_type IN ('mobile', 'tablet', 'desktop')),
language_used VARCHAR(50) CHECK (language_used IN ('english', 'spanish')) NOT NULL,
assisted_by VARCHAR(255),
status VARCHAR(50) CHECK (status IN ('in_progress', 'submitted', 'processing', 'completed', 'abandoned')) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'in_progress' CHECK (state IN ('in_progress', 'submitted', 'processing', 'completed', 'abandoned')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_intakeapplications_deleted ON intakeapplications(deleted_at) WHERE deleted_at IS NULL;
