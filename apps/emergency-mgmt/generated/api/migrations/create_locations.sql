
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS locations CASCADE;

CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
name VARCHAR(255) NOT NULL,
address VARCHAR(255),
coordinates JSONB,
capacity INTEGER,
type VARCHAR(50) CHECK (type IN ('shelter', 'hospital', 'fire_station', 'police_station', 'command_center')) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'inactive')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_locations_deleted ON locations(deleted_at) WHERE deleted_at IS NULL;
