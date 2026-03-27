-- Cohesive Platform - Platform Schema
-- Migration: 003_platform_schema.sql
-- Purpose: Create platform schema for shared entities (User)

-- Create platform schema for shared entities
CREATE SCHEMA IF NOT EXISTS platform;

-- Platform users table
-- Shared across all applications for authentication and audit trails
CREATE TABLE platform.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  external_auth_id VARCHAR(255),
  auth_provider VARCHAR(50) DEFAULT 'dev',
  roles TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Index for email lookups (most common query pattern)
CREATE INDEX idx_users_email ON platform.users(email) WHERE is_active = true;

-- Index for auth provider lookups
CREATE INDEX idx_users_auth_provider ON platform.users(auth_provider) WHERE is_active = true;

-- Seed system user (used for automated operations)
INSERT INTO platform.users (id, email, name, auth_provider, roles)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'system@cohesive.platform',
  'System',
  'internal',
  ARRAY['system']
) ON CONFLICT (email) DO NOTHING;

-- Seed development user (used for local development)
INSERT INTO platform.users (id, email, name, auth_provider, roles)
VALUES (
  '00000000-0000-0000-0000-000000000010',
  'dev@example.com',
  'Dev User',
  'dev',
  ARRAY['admin', 'developer']
) ON CONFLICT (email) DO NOTHING;

-- Record this migration
INSERT INTO _migrations (name) VALUES ('003_platform_schema')
  ON CONFLICT (name) DO NOTHING;
