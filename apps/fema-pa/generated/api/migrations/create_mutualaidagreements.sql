
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS mutualaidagreements CASCADE;

CREATE TABLE mutualaidagreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
agreement_type VARCHAR(50) CHECK (agreement_type IN ('emac', 'state_compact', 'regional', 'local')) NOT NULL,
agreement_name VARCHAR(255) NOT NULL,
parties TEXT[] NOT NULL,
effective_date DATE NOT NULL,
expiration_date DATE,
agreement_document VARCHAR(255) NOT NULL,
cost_reimbursement_terms TEXT,
resource_types_covered TEXT[],
notification_requirements TEXT,
insurance_liability_terms TEXT,
primary_contact_name VARCHAR(255) NOT NULL,
primary_contact_email VARCHAR(255) NOT NULL,
primary_contact_phone VARCHAR(255) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'executed', 'active', 'expired', 'terminated')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_mutualaidagreements_deleted ON mutualaidagreements(deleted_at) WHERE deleted_at IS NULL;
