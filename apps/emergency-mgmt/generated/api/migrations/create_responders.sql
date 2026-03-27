
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS responders CASCADE;

CREATE TABLE responders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id TEXT NOT NULL,
certifications TEXT[],
specialties TEXT[],
availability_status VARCHAR(50) CHECK (availability_status IN ('available', 'on_duty', 'off_duty', 'unavailable')) NOT NULL,
contact_number VARCHAR(255),
  state VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'on_leave', 'inactive')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_responders_deleted ON responders(deleted_at) WHERE deleted_at IS NULL;
