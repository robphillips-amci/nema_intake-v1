
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS projectworksheets CASCADE;

CREATE TABLE projectworksheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
pw_number VARCHAR(255) NOT NULL,
disaster_number VARCHAR(255) NOT NULL,
fema_pa_id VARCHAR(255) NOT NULL,
project_title VARCHAR(255) NOT NULL,
damage_description TEXT NOT NULL,
scope_of_work TEXT NOT NULL,
category VARCHAR(50) CHECK (category IN ('a_debris_removal', 'b_emergency_protective', 'c_roads_bridges', 'd_water_control', 'e_buildings_equipment', 'f_utilities', 'g_parks_recreation')) NOT NULL,
project_size VARCHAR(50) CHECK (project_size IN ('small', 'large')),
estimated_cost TEXT NOT NULL,
actual_cost TEXT,
federal_share_percentage TEXT,
incident_start_date DATE NOT NULL,
incident_end_date DATE,
rpa_submission_deadline DATE,
completion_deadline DATE,
work_type VARCHAR(50) CHECK (work_type IN ('emergency', 'permanent', 'improved_project', 'alternate_project')) NOT NULL,
primary_facility_id UUID,
  state VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'ready_for_review', 'submitted_to_fema', 'under_fema_review', 'obligated', 'in_progress', 'completed', 'closed')),
  assigned_to UUID,
  assigned_at TIMESTAMP,
  assigned_by UUID,
  sla_target_at TIMESTAMP,
  sla_breached_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_projectworksheets_deleted ON projectworksheets(deleted_at) WHERE deleted_at IS NULL;
