
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS eligibilitydeterminations CASCADE;

CREATE TABLE eligibilitydeterminations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
determination_number VARCHAR(255) NOT NULL,
household_id UUID NOT NULL,
person_id UUID,
program_id UUID NOT NULL,
application_id UUID,
determination_date TIMESTAMP NOT NULL,
status VARCHAR(50) CHECK (status IN ('eligible', 'not_eligible', 'conditionally_eligible', 'pending_verification', 'pending_documents', 'expired')) NOT NULL,
determination_method VARCHAR(50) CHECK (determination_method IN ('automated', 'manual_override', 'categorical')) NOT NULL,
determined_by UUID,
rule_results TEXT NOT NULL,
rules_passed INTEGER NOT NULL,
rules_failed INTEGER NOT NULL,
rules_total INTEGER NOT NULL,
eligibility_reasons TEXT[] NOT NULL,
categorical_basis VARCHAR(50) CHECK (categorical_basis IN ('snap_recipient', 'tanf_recipient', 'ssi_recipient', 'homeless', 'foster_child', 'veteran')),
income_data_snapshot TEXT,
household_data_snapshot TEXT,
person_data_snapshot TEXT,
fpl_used TEXT,
income_as_fpl_percent TEXT,
effective_date DATE NOT NULL,
expiration_date DATE,
override_reason TEXT,
notes TEXT,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('pending_verification', 'pending_documents', 'eligible', 'not_eligible', 'conditionally_eligible', 'expired')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (household_id) REFERENCES households(id),
  FOREIGN KEY (person_id) REFERENCES people(id),
  FOREIGN KEY (program_id) REFERENCES programs(id),
  FOREIGN KEY (application_id) REFERENCES applications(id)
);

CREATE INDEX IF NOT EXISTS idx_eligibilitydeterminations_deleted ON eligibilitydeterminations(deleted_at) WHERE deleted_at IS NULL;
