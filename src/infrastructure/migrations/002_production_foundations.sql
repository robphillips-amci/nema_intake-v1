-- Cohesive Platform - Production Foundations
-- Migration: 002_production_foundations.sql
-- Date: 2025-01-21
--
-- Adds:
--   - Version column for optimistic locking
--   - Enhanced scheduled_actions with worker support
--   - Tenants table for multi-tenancy
--   - Monitoring tables for cache and worker stats

-- ═══════════════════════════════════════════════════════════════
-- Optimistic Locking Support
-- ═══════════════════════════════════════════════════════════════

-- Add version column to records table for optimistic locking
ALTER TABLE records ADD COLUMN IF NOT EXISTS sys_version INTEGER NOT NULL DEFAULT 1;

-- Create index for version lookups
CREATE INDEX IF NOT EXISTS idx_records_version ON records(id, sys_version);

-- ═══════════════════════════════════════════════════════════════
-- Enhanced Scheduled Actions Table
-- ═══════════════════════════════════════════════════════════════

-- Add missing columns to scheduled_actions for worker support
ALTER TABLE scheduled_actions ADD COLUMN IF NOT EXISTS tenant_id UUID;
ALTER TABLE scheduled_actions ADD COLUMN IF NOT EXISTS entity_name VARCHAR(100);
ALTER TABLE scheduled_actions ADD COLUMN IF NOT EXISTS locked_by VARCHAR(100);
ALTER TABLE scheduled_actions ADD COLUMN IF NOT EXISTS locked_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE scheduled_actions ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE scheduled_actions ADD COLUMN IF NOT EXISTS last_error TEXT;

-- Rename error to last_error if it exists (make idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_name = 'scheduled_actions' AND column_name = 'error')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'scheduled_actions' AND column_name = 'last_error') THEN
    ALTER TABLE scheduled_actions RENAME COLUMN error TO last_error;
  END IF;
END $$;

-- Index for stale lock detection
CREATE INDEX IF NOT EXISTS idx_scheduled_locked
  ON scheduled_actions(locked_at)
  WHERE status = 'processing';

-- Index for tenant-based queries
CREATE INDEX IF NOT EXISTS idx_scheduled_tenant
  ON scheduled_actions(tenant_id);

-- ═══════════════════════════════════════════════════════════════
-- Tenants Table
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _tenant (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  schema_name VARCHAR(100) NOT NULL UNIQUE,
  subdomain VARCHAR(100) UNIQUE,
  settings JSONB DEFAULT '{
    "timezone": "UTC",
    "dateFormat": "YYYY-MM-DD",
    "traceLevel": "full",
    "traceSamplingRate": 1.0
  }',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Index for subdomain lookups
CREATE INDEX IF NOT EXISTS idx_tenant_subdomain
  ON _tenant(subdomain)
  WHERE is_active = true;

-- Insert test tenant (idempotent)
INSERT INTO _tenant (id, name, schema_name)
VALUES ('00000000-0000-0000-0000-000000000001', 'Test Tenant', 'test')
ON CONFLICT (schema_name) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- Users Table (basic structure for context)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _user (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES _tenant(id),
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  roles TEXT[] DEFAULT '{}',
  jurisdictions TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true,

  UNIQUE(tenant_id, email)
);

-- Index for user lookups
CREATE INDEX IF NOT EXISTS idx_user_tenant
  ON _user(tenant_id)
  WHERE is_active = true;

-- Insert test users (idempotent)
INSERT INTO _user (id, tenant_id, email, name, roles, jurisdictions)
VALUES
  ('00000000-0000-0000-0000-000000000101',
   '00000000-0000-0000-0000-000000000001',
   'test@example.com',
   'Test User',
   ARRAY['coordinator'],
   ARRAY['jurisdiction-001']),
  ('00000000-0000-0000-0000-000000000102',
   '00000000-0000-0000-0000-000000000001',
   'admin@example.com',
   'Test Admin',
   ARRAY['admin'],
   ARRAY['*']),
  ('00000000-0000-0000-0000-000000000103',
   '00000000-0000-0000-0000-000000000001',
   'manager@example.com',
   'Test Manager',
   ARRAY['manager', 'coordinator'],
   ARRAY['jurisdiction-001', 'jurisdiction-002'])
ON CONFLICT (tenant_id, email) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- Cache Stats Table (optional - for monitoring)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _cache_stats (
  id SERIAL PRIMARY KEY,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  cache_type VARCHAR(50) NOT NULL,
  hits INTEGER NOT NULL,
  misses INTEGER NOT NULL,
  size INTEGER NOT NULL,
  hit_rate DECIMAL(5, 4)
);

-- Index for recent stats queries
CREATE INDEX IF NOT EXISTS idx_cache_stats_time
  ON _cache_stats(recorded_at DESC);

-- ═══════════════════════════════════════════════════════════════
-- Worker Stats Table (optional - for monitoring)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _worker_stats (
  id SERIAL PRIMARY KEY,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  worker_id VARCHAR(100) NOT NULL,
  processed INTEGER NOT NULL,
  succeeded INTEGER NOT NULL,
  failed INTEGER NOT NULL,
  errors INTEGER NOT NULL
);

-- Index for worker stats queries
CREATE INDEX IF NOT EXISTS idx_worker_stats_time
  ON _worker_stats(recorded_at DESC);

-- ═══════════════════════════════════════════════════════════════
-- Record this migration
-- ═══════════════════════════════════════════════════════════════
INSERT INTO _migrations (name) VALUES ('002_production_foundations')
  ON CONFLICT (name) DO NOTHING;
