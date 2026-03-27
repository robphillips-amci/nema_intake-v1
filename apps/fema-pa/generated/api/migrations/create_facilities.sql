
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS facilities CASCADE;

CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
facility_id VARCHAR(255) NOT NULL,
facility_name VARCHAR(255) NOT NULL,
address VARCHAR(255) NOT NULL,
gps_coordinates TEXT NOT NULL,
year_built INTEGER,
facility_type VARCHAR(50) CHECK (facility_type IN ('building', 'road', 'bridge', 'utility', 'park', 'water_system', 'wastewater', 'other')) NOT NULL,
replacement_value TEXT,
insurance_carrier VARCHAR(255),
insurance_coverage_amount TEXT,
has_flood_insurance BOOLEAN,
flood_zone VARCHAR(255),
in_sfha BOOLEAN,
historic_register_status VARCHAR(50) CHECK (historic_register_status IN ('listed', 'eligible', 'not_listed', 'unknown')),
historic_register_id VARCHAR(255),
pre_disaster_photos TEXT[],
  state VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'damaged', 'under_repair', 'demolished')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_facilities_deleted ON facilities(deleted_at) WHERE deleted_at IS NULL;
