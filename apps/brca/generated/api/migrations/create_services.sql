
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS services CASCADE;

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
service_number VARCHAR(255) NOT NULL,
service_category VARCHAR(50) CHECK (service_category IN ('emergency_assistance', 'employment_services', 'education_services', 'income_management', 'housing_services', 'health_services', 'nutrition_services', 'childcare_services', 'senior_services', 'transportation', 'legal_services', 'crisis_intervention', 'other')) NOT NULL,
service_type VARCHAR(255) NOT NULL,
service_date DATE NOT NULL,
quantity TEXT,
unit VARCHAR(255),
dollar_value TEXT,
funding_source VARCHAR(50) CHECK (funding_source IN ('csbg', 'liheap_energy_assistance', 'liheap_weatherization', 'head_start', 'older_americans_act', 'cdbg', 'other_federal', 'state', 'local', 'private_donation')) NOT NULL,
provided_by VARCHAR(255) NOT NULL,
location VARCHAR(50) CHECK (location IN ('office', 'home_visit', 'community_site', 'phone', 'online', 'other')),
description TEXT,
outcome TEXT,
follow_up_needed BOOLEAN,
follow_up_date DATE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_services_deleted ON services(deleted_at) WHERE deleted_at IS NULL;
