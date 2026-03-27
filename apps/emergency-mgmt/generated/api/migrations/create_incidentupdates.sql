
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS incidentupdates CASCADE;

CREATE TABLE incidentupdates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
incident_ref UUID NOT NULL,
update_text TEXT NOT NULL,
update_type VARCHAR(50) CHECK (update_type IN ('status_change', 'note', 'action_taken', 'resource_deployed')) NOT NULL,
visibility VARCHAR(50) CHECK (visibility IN ('internal', 'public')) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_incidentupdates_deleted ON incidentupdates(deleted_at) WHERE deleted_at IS NULL;
