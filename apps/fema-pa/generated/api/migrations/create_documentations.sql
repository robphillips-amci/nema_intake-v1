
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS documentations CASCADE;

CREATE TABLE documentations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
project_worksheet_id UUID NOT NULL,
document_type VARCHAR(50) CHECK (document_type IN ('invoice', 'payroll', 'timesheets', 'photos', 'contracts', 'force_account', 'insurance_policy', 'procurement', 'other')) NOT NULL,
file_name VARCHAR(255) NOT NULL,
file_reference VARCHAR(255) NOT NULL,
upload_date DATE,
uploaded_by VARCHAR(255) NOT NULL,
description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_documentations_deleted ON documentations(deleted_at) WHERE deleted_at IS NULL;
