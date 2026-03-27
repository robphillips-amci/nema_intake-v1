import type { CreateDocumentVersion } from '../../api/schemas/DocumentVersion';

export function createDocumentVersionData(overrides?: Partial<CreateDocumentVersion>): CreateDocumentVersion {
  return {
  document_ref: '00000000-0000-0000-0000-000000000000',
  version_number: 0,
  content: 'test-content',
  change_summary: 'test-change_summary',
    ...overrides
  };
}

export function createDocumentVersionList(count: number, overrides?: Partial<CreateDocumentVersion>): CreateDocumentVersion[] {
  return Array.from({ length: count }, (_, i) =>
    createDocumentVersionData({ ...overrides })
  );
}
