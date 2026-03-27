
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS eligibilityrules CASCADE;

CREATE TABLE eligibilityrules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
rule_code VARCHAR(255) NOT NULL,
name VARCHAR(255) NOT NULL,
description TEXT NOT NULL,
program_id UUID NOT NULL,
rule_type VARCHAR(50) CHECK (rule_type IN ('income_fpl_percent', 'income_absolute', 'age_range', 'age_minimum', 'age_maximum', 'household_size', 'county', 'relationship', 'role', 'boolean_flag', 'categorical', 'homeowner_status', 'custom')) NOT NULL,
applies_to VARCHAR(50) CHECK (applies_to IN ('household', 'person')) NOT NULL,
field_path VARCHAR(255) NOT NULL,
operator VARCHAR(50) CHECK (operator IN ('equals', 'not_equals', 'greater_than', 'greater_than_or_equal', 'less_than', 'less_than_or_equal', 'between', 'in', 'not_in', 'is_true', 'is_false', 'fpl_percent_lte')) NOT NULL,
value VARCHAR(255),
value_min VARCHAR(255),
value_max VARCHAR(255),
values TEXT[],
rule_logic VARCHAR(50) CHECK (rule_logic IN ('must_pass', 'should_pass', 'bonus')) NOT NULL,
failure_message VARCHAR(255) NOT NULL,
success_message VARCHAR(255) NOT NULL,
priority_order INTEGER NOT NULL,
is_active BOOLEAN NOT NULL,
effective_date DATE,
expiration_date DATE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (program_id) REFERENCES programs(id)
);

CREATE INDEX IF NOT EXISTS idx_eligibilityrules_deleted ON eligibilityrules(deleted_at) WHERE deleted_at IS NULL;
