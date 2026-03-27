
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS equipment CASCADE;

CREATE TABLE equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
equipment_id VARCHAR(255) NOT NULL,
description VARCHAR(255) NOT NULL,
make_model_year VARCHAR(255),
vin_serial VARCHAR(255),
fema_cost_code VARCHAR(255) NOT NULL,
fema_hourly_rate TEXT NOT NULL,
ownership_status VARCHAR(50) CHECK (ownership_status IN ('owned', 'leased', 'rented')) NOT NULL,
qr_tag_id VARCHAR(255),
condition_documentation TEXT,
normal_department VARCHAR(255),
  state VARCHAR(50) NOT NULL DEFAULT 'available' CHECK (state IN ('available', 'deployed', 'maintenance', 'retired')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_equipment_deleted ON equipment(deleted_at) WHERE deleted_at IS NULL;
