-- Cohesive Platform - Initial Schema
-- Migration: 001_initial.sql

-- Behavior manifests
-- Stores the YAML/JSON manifest definitions for entities
CREATE TABLE IF NOT EXISTS manifests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_name VARCHAR(255) NOT NULL,
  namespace VARCHAR(255) NOT NULL,
  version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
  manifest JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(entity_name, namespace, version)
);

-- Index for looking up active manifests
CREATE INDEX IF NOT EXISTS idx_manifests_active
  ON manifests(entity_name, namespace)
  WHERE is_active = true;

-- Dynamic records
-- Stores all entity instances with their data as JSONB
CREATE TABLE IF NOT EXISTS records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_name VARCHAR(255) NOT NULL,
  namespace VARCHAR(255) NOT NULL,
  state VARCHAR(100),
  data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by VARCHAR(255),
  updated_by VARCHAR(255)
);

-- Index for querying records by entity type
CREATE INDEX IF NOT EXISTS idx_records_entity
  ON records(entity_name, namespace);

-- Index for querying records by state
CREATE INDEX IF NOT EXISTS idx_records_state
  ON records(entity_name, state);

-- GIN index for JSONB queries on data
CREATE INDEX IF NOT EXISTS idx_records_data
  ON records USING GIN (data);

-- Execution traces
-- Complete audit trail of capability evaluations and actions
CREATE TABLE IF NOT EXISTS traces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  entity_name VARCHAR(255) NOT NULL,
  namespace VARCHAR(255) NOT NULL,
  event VARCHAR(100) NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  entries JSONB NOT NULL DEFAULT '[]',
  duration_ms INTEGER,
  user_id VARCHAR(255),
  summary TEXT
);

-- Index for querying traces by record
CREATE INDEX IF NOT EXISTS idx_traces_record
  ON traces(record_id);

-- Index for querying traces by entity and time (for analytics)
CREATE INDEX IF NOT EXISTS idx_traces_entity_time
  ON traces(entity_name, timestamp DESC);

-- Index for querying traces by event type
CREATE INDEX IF NOT EXISTS idx_traces_event
  ON traces(event);

-- Scheduled actions
-- For capabilities that need to execute actions in the future (e.g., escalation timers)
CREATE TABLE IF NOT EXISTS scheduled_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  capability VARCHAR(100) NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  parameters JSONB DEFAULT '{}',
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  executed_at TIMESTAMP WITH TIME ZONE,
  error TEXT
);

-- Index for finding pending actions that need execution
CREATE INDEX IF NOT EXISTS idx_scheduled_pending
  ON scheduled_actions(scheduled_for)
  WHERE status = 'pending';

-- Index for querying actions by record
CREATE INDEX IF NOT EXISTS idx_scheduled_record
  ON scheduled_actions(record_id);

-- Migration tracking table
CREATE TABLE IF NOT EXISTS _migrations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Record this migration
INSERT INTO _migrations (name) VALUES ('001_initial')
  ON CONFLICT (name) DO NOTHING;
