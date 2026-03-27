
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS costlineitems CASCADE;

CREATE TABLE costlineitems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
project_worksheet_id UUID NOT NULL,
cost_type VARCHAR(50) CHECK (cost_type IN ('labor', 'equipment', 'materials', 'contract', 'other')) NOT NULL,
description VARCHAR(255) NOT NULL,
quantity TEXT NOT NULL,
unit VARCHAR(255) NOT NULL,
unit_cost TEXT NOT NULL,
total_cost TEXT,
personnel_id UUID,
equipment_id UUID,
date_of_work DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_costlineitems_deleted ON costlineitems(deleted_at) WHERE deleted_at IS NULL;
