
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS disasterevents CASCADE;

CREATE TABLE disasterevents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
disaster_number VARCHAR(255) NOT NULL,
disaster_name VARCHAR(255) NOT NULL,
disaster_type VARCHAR(50) CHECK (disaster_type IN ('hurricane', 'flood', 'tornado', 'wildfire', 'earthquake', 'winter_storm', 'severe_storm', 'mudslide', 'other')) NOT NULL,
state_abbr VARCHAR(255) NOT NULL,
declared_counties TEXT[] NOT NULL,
declaration_date DATE NOT NULL,
incident_period_start DATE NOT NULL,
incident_period_end DATE,
intake_open_date DATE NOT NULL,
intake_close_date DATE,
fema_ia_available BOOLEAN NOT NULL,
sba_loans_available BOOLEAN NOT NULL,
welcome_message TEXT,
contact_phone VARCHAR(255),
drc_locations TEXT,
is_active BOOLEAN NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'intake_open' CHECK (state IN ('intake_open', 'intake_closed', 'assistance_active', 'closed')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_disasterevents_deleted ON disasterevents(deleted_at) WHERE deleted_at IS NULL;
