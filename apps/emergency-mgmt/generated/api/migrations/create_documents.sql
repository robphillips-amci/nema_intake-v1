
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS documents CASCADE;

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
title VARCHAR(255) NOT NULL,
content TEXT NOT NULL,
document_type VARCHAR(50) CHECK (document_type IN ('plan', 'procedure', 'report', 'training')) NOT NULL,
current_version INTEGER,
  state VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'review', 'published', 'archived')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id)
);

CREATE INDEX IF NOT EXISTS idx_documents_deleted ON documents(deleted_at) WHERE deleted_at IS NULL;
