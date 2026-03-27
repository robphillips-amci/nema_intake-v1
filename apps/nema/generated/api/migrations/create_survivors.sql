
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS survivors CASCADE;

CREATE TABLE survivors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
disaster_event_id UUID NOT NULL,
survivor_household_id UUID,
first_name VARCHAR(255) NOT NULL,
middle_name VARCHAR(255),
last_name VARCHAR(255) NOT NULL,
date_of_birth DATE NOT NULL,
ssn_last4 VARCHAR(255),
has_full_ssn BOOLEAN,
citizenship_status VARCHAR(50) CHECK (citizenship_status IN ('us_citizen', 'permanent_resident', 'qualified_alien', 'other', 'decline_to_answer')),
phone_primary VARCHAR(255) NOT NULL,
phone_secondary VARCHAR(255),
email VARCHAR(255),
preferred_contact VARCHAR(50) CHECK (preferred_contact IN ('phone', 'text', 'email')) NOT NULL,
preferred_language VARCHAR(50) CHECK (preferred_language IN ('english', 'spanish', 'other')) NOT NULL,
other_language VARCHAR(255),
is_head_of_household BOOLEAN NOT NULL,
relationship_to_head VARCHAR(50) CHECK (relationship_to_head IN ('self', 'spouse', 'child', 'parent', 'grandparent', 'sibling', 'other')),
has_disability BOOLEAN,
requires_accessibility BOOLEAN,
is_veteran BOOLEAN,
is_active_military BOOLEAN,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_survivors_deleted ON survivors(deleted_at) WHERE deleted_at IS NULL;
