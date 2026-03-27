
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS incidents CASCADE;

CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
title VARCHAR(255) NOT NULL,
description TEXT,
severity VARCHAR(50) CHECK (severity IN ('low', 'medium', 'critical')) NOT NULL,
location VARCHAR(255),
  state VARCHAR(50) NOT NULL DEFAULT 'new' CHECK (state IN ('new', 'assigned', 'in_progress', 'resolved', 'closed')),
  assigned_to UUID,
  assigned_at TIMESTAMP,
  assigned_by UUID,
  escalated_to UUID,
  escalated_at TIMESTAMP,
  escalation_reason TEXT,
  sla_target_at TIMESTAMP,
  sla_breached_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_incidents_deleted ON incidents(deleted_at) WHERE deleted_at IS NULL;
