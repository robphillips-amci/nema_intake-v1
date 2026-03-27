
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS resources CASCADE;

CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
name VARCHAR(255) NOT NULL,
type VARCHAR(50) CHECK (type IN ('vehicle', 'equipment', 'supplies', 'personnel')) NOT NULL,
quantity INTEGER,
location_ref UUID,
incident_ref UUID,
  state VARCHAR(50) NOT NULL DEFAULT 'available' CHECK (state IN ('available', 'assigned', 'in_use', 'maintenance', 'retired')),
  assigned_to UUID,
  assigned_at TIMESTAMP,
  assigned_by UUID,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_resources_deleted ON resources(deleted_at) WHERE deleted_at IS NULL;
