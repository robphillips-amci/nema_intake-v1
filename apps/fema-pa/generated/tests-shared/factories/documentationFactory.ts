import type { CreateDocumentation } from '../../api/schemas/Documentation';

export function createDocumentationData(overrides?: Partial<CreateDocumentation>): CreateDocumentation {
  return {
  project_worksheet_id: null,
  document_type: 'invoice',
  file_name: 'test-file_name',
  file_reference: 'test-file_reference',
  upload_date: new Date().toISOString().split('T')[0],
  uploaded_by: 'test-uploaded_by',
  description: 'test-description',
    ...overrides
  };
}

export function createDocumentationList(count: number, overrides?: Partial<CreateDocumentation>): CreateDocumentation[] {
  return Array.from({ length: count }, (_, i) =>
    createDocumentationData({ ...overrides })
  );
}
