
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS policies CASCADE;

CREATE TABLE policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
policy_type VARCHAR(50) CHECK (policy_type IN ('pay', 'procurement', 'travel', 'mutual_aid')) NOT NULL,
policy_name VARCHAR(255) NOT NULL,
effective_date DATE NOT NULL,
policy_document VARCHAR(255) NOT NULL,
overtime_trigger_daily TEXT,
overtime_trigger_weekly TEXT,
hazard_pay_criteria TEXT,
callback_pay_criteria TEXT,
micropurchase_threshold TEXT,
simplified_acquisition_threshold TEXT,
has_contingency_clause BOOLEAN,
uniformly_applied BOOLEAN,
ai_validation_results TEXT,
  state VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'active', 'superseded')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_policies_deleted ON policies(deleted_at) WHERE deleted_at IS NULL;
