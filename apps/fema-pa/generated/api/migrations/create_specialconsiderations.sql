
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS specialconsiderations CASCADE;

CREATE TABLE specialconsiderations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
project_worksheet_id UUID NOT NULL,
consideration_type VARCHAR(50) CHECK (consideration_type IN ('insurance', 'floodplain', 'historic_property', 'environmental', 'procurement')) NOT NULL,
status VARCHAR(50) CHECK (status IN ('flagged', 'under_review', 'cleared', 'requires_action')) NOT NULL,
description TEXT NOT NULL,
required_action TEXT,
auto_generated BOOLEAN,
  state VARCHAR(50) NOT NULL DEFAULT 'flagged' CHECK (state IN ('flagged', 'under_review', 'cleared', 'requires_action')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_specialconsiderations_deleted ON specialconsiderations(deleted_at) WHERE deleted_at IS NULL;
