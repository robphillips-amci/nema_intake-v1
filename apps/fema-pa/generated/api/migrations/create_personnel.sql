
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS personnel CASCADE;

CREATE TABLE personnel (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
employee_id VARCHAR(255) NOT NULL,
full_name VARCHAR(255) NOT NULL,
job_title VARCHAR(255) NOT NULL,
department VARCHAR(255) NOT NULL,
hourly_rate TEXT,
salary_annual TEXT,
budget_status VARCHAR(50) CHECK (budget_status IN ('budgeted', 'unbudgeted')) NOT NULL,
employment_type VARCHAR(50) CHECK (employment_type IN ('permanent', 'temporary', 'seasonal', 'contract')) NOT NULL,
normal_work_schedule TEXT,
fringe_rate_regular TEXT NOT NULL,
fringe_rate_overtime TEXT NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'inactive', 'terminated')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_personnel_deleted ON personnel(deleted_at) WHERE deleted_at IS NULL;
