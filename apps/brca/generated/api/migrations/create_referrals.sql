
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS referrals CASCADE;

CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
referral_number VARCHAR(255) NOT NULL,
referral_date DATE NOT NULL,
referred_to_organization VARCHAR(255) NOT NULL,
organization_contact_name VARCHAR(255),
organization_phone VARCHAR(255),
organization_email VARCHAR(255),
service_needed VARCHAR(255) NOT NULL,
service_category VARCHAR(50) CHECK (service_category IN ('mental_health', 'domestic_violence', 'substance_abuse', 'legal_aid', 'healthcare', 'food_pantry', 'clothing', 'job_training', 'housing', 'utility_assistance', 'transportation', 'disability_services', 'other')) NOT NULL,
urgency VARCHAR(50) CHECK (urgency IN ('routine', 'soon', 'urgent', 'emergency')) NOT NULL,
referral_method VARCHAR(50) CHECK (referral_method IN ('phone_call', 'email', 'fax', 'warm_handoff', 'letter', 'online_form')) NOT NULL,
information_shared TEXT,
consent_obtained BOOLEAN NOT NULL,
consent_date DATE,
status VARCHAR(50) CHECK (status IN ('pending', 'contacted_agency', 'family_contacted_agency', 'appointment_scheduled', 'services_received', 'declined_by_family', 'agency_unable_to_serve', 'no_follow_up')) NOT NULL,
family_followed_up BOOLEAN,
appointment_date DATE,
services_received BOOLEAN,
outcome TEXT,
follow_up_date DATE,
notes TEXT,
  state VARCHAR(50) NOT NULL DEFAULT 'undefined' CHECK (state IN ('pending', 'contacted_agency', 'family_contacted_agency', 'appointment_scheduled', 'services_received', 'declined_by_family', 'agency_unable_to_serve', 'no_follow_up')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_referrals_deleted ON referrals(deleted_at) WHERE deleted_at IS NULL;
