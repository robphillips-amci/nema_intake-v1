
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS documentversions CASCADE;

CREATE TABLE documentversions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
document_ref UUID NOT NULL,
version_number INTEGER NOT NULL,
content TEXT NOT NULL,
change_summary TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id),
  FOREIGN KEY (document_ref) REFERENCES documents(id)
);

CREATE INDEX IF NOT EXISTS idx_documentversions_deleted ON documentversions(deleted_at) WHERE deleted_at IS NULL;
