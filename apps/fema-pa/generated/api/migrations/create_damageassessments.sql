
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS damageassessments CASCADE;

CREATE TABLE damageassessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
assessment_id VARCHAR(255) NOT NULL,
facility_id UUID NOT NULL,
disaster_number VARCHAR(255) NOT NULL,
assessment_date DATE NOT NULL,
assessor_name VARCHAR(255) NOT NULL,
damage_category VARCHAR(50) CHECK (damage_category IN ('none', 'minor', 'major', 'destroyed')) NOT NULL,
estimated_damage_cost TEXT,
damage_description TEXT NOT NULL,
damage_photos TEXT[],
gps_coordinates TEXT,
in_designated_area BOOLEAN,
preliminary_eligibility VARCHAR(50) CHECK (preliminary_eligibility IN ('eligible', 'questionable', 'ineligible', 'needs_ehp_review')),
recommended_category VARCHAR(50) CHECK (recommended_category IN ('a', 'b', 'c', 'd', 'e', 'f', 'g')),
  state VARCHAR(50) NOT NULL DEFAULT 'scheduled' CHECK (state IN ('scheduled', 'in_progress', 'completed', 'converted_to_pw')),
  assigned_to UUID,
  assigned_at TIMESTAMP,
  assigned_by UUID,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_damageassessments_deleted ON damageassessments(deleted_at) WHERE deleted_at IS NULL;
