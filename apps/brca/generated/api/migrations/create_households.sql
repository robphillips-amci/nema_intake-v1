
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS households CASCADE;

CREATE TABLE households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
household_number VARCHAR(255) NOT NULL,
primary_address VARCHAR(255) NOT NULL,
mailing_address VARCHAR(255),
phone_primary VARCHAR(255) NOT NULL,
phone_secondary VARCHAR(255),
email VARCHAR(255),
preferred_contact_method VARCHAR(50) CHECK (preferred_contact_method IN ('phone', 'text', 'email', 'mail')) NOT NULL,
preferred_language VARCHAR(50) CHECK (preferred_language IN ('english', 'spanish', 'other')) NOT NULL,
other_language VARCHAR(255),
household_size INTEGER NOT NULL,
total_annual_income TEXT NOT NULL,
income_verified_date DATE,
income_verification_expiry DATE,
county VARCHAR(255) NOT NULL,
homeless BOOLEAN NOT NULL,
veteran_household BOOLEAN NOT NULL,
receives_snap BOOLEAN NOT NULL,
receives_tanf BOOLEAN NOT NULL,
receives_ssi BOOLEAN NOT NULL,
consent_share_information BOOLEAN NOT NULL,
consent_date DATE,
status VARCHAR(50) CHECK (status IN ('active', 'inactive', 'archived')) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('active', 'inactive', 'archived')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_households_deleted ON households(deleted_at) WHERE deleted_at IS NULL;
