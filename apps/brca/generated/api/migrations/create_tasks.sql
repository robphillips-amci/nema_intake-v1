
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS tasks CASCADE;

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
task_number VARCHAR(255) NOT NULL,
subject VARCHAR(255) NOT NULL,
description TEXT,
task_type VARCHAR(50) CHECK (task_type IN ('follow_up', 'documentation', 'recertification', 'inspection', 'home_visit', 'appointment_scheduling', 'approval_required', 'deadline_approaching', 'system_generated', 'manual')) NOT NULL,
priority VARCHAR(50) CHECK (priority IN ('low', 'normal', 'high', 'urgent')) NOT NULL,
status VARCHAR(50) CHECK (status IN ('pending', 'in_progress', 'waiting', 'completed', 'cancelled')) NOT NULL,
created_date TIMESTAMP NOT NULL,
due_date DATE,
days_until_due INTEGER,
overdue BOOLEAN,
completed_date TIMESTAMP,
completed_by VARCHAR(255),
completion_notes TEXT,
waiting_reason TEXT,
escalated BOOLEAN,
escalated_to VARCHAR(255),
escalation_date TIMESTAMP,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('pending', 'in_progress', 'waiting', 'completed', 'cancelled')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_tasks_deleted ON tasks(deleted_at) WHERE deleted_at IS NULL;
