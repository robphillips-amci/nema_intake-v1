import type { CreateDocument } from '../../api/schemas/Document';

export function createDocumentData(overrides?: Partial<CreateDocument>): CreateDocument {
  return {
  title: 'test-title',
  content: 'test-content',
  document_type: 'plan',
  current_version: 0,
    ...overrides
  };
}

export function createDocumentList(count: number, overrides?: Partial<CreateDocument>): CreateDocument[] {
  return Array.from({ length: count }, (_, i) =>
    createDocumentData({ ...overrides })
  );
}
