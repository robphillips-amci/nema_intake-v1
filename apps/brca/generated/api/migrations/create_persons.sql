
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS persons CASCADE;

CREATE TABLE persons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
first_name VARCHAR(255) NOT NULL,
middle_name VARCHAR(255),
last_name VARCHAR(255) NOT NULL,
suffix VARCHAR(255),
date_of_birth DATE NOT NULL,
age INTEGER,
ssn VARCHAR(255),
gender VARCHAR(50) CHECK (gender IN ('male', 'female', 'non_binary', 'prefer_not_to_say')),
race TEXT[],
ethnicity VARCHAR(50) CHECK (ethnicity IN ('hispanic_latino', 'not_hispanic_latino')),
relationship_to_head VARCHAR(50) CHECK (relationship_to_head IN ('head_of_household', 'spouse', 'partner', 'child', 'parent', 'grandparent', 'grandchild', 'sibling', 'other_relative', 'unrelated')) NOT NULL,
roles TEXT[],
primary_language VARCHAR(50) CHECK (primary_language IN ('english', 'spanish', 'other')) NOT NULL,
disabled BOOLEAN,
disability_type TEXT[],
foster_child BOOLEAN,
homeless BOOLEAN,
veteran BOOLEAN,
email VARCHAR(255),
phone VARCHAR(255),
emergency_contact_name VARCHAR(255),
emergency_contact_phone VARCHAR(255),
emergency_contact_relationship VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  tenant_id UUID,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_persons_tenant ON persons(tenant_id);
CREATE INDEX IF NOT EXISTS idx_persons_deleted ON persons(deleted_at) WHERE deleted_at IS NULL;
