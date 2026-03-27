
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS eligibilityrules CASCADE;

CREATE TABLE eligibilityrules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
program_id UUID NOT NULL,
rule_code VARCHAR(255) NOT NULL,
name VARCHAR(255) NOT NULL,
description TEXT,
applies_to VARCHAR(50) CHECK (applies_to IN ('household', 'individual', 'disaster')) NOT NULL,
field_path VARCHAR(255) NOT NULL,
operator VARCHAR(255) NOT NULL,
value VARCHAR(255),
value_min VARCHAR(255),
value_max VARCHAR(255),
values TEXT[],
rule_logic VARCHAR(255) NOT NULL,
priority_order INTEGER NOT NULL,
failure_message VARCHAR(255) NOT NULL,
success_message VARCHAR(255) NOT NULL,
is_active BOOLEAN NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_eligibilityrules_deleted ON eligibilityrules(deleted_at) WHERE deleted_at IS NULL;
