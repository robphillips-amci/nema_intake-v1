import type { CreateDocument } from '../../api/schemas/Document';

export function createDocumentData(overrides?: Partial<CreateDocument>): CreateDocument {
  return {
  document_number: 'test-document_number',
  document_type: 'id_drivers_license',
  document_category: 'identification',
  file_name: 'test-file_name',
  file_path: 'test-file_path',
  file_size_bytes: 0,
  mime_type: 'test-mime_type',
  uploaded_by: 'test-uploaded_by',
  upload_date: null,
  upload_method: 'staff_upload',
  description: 'test-description',
  document_date: new Date().toISOString().split('T')[0],
  expiration_date: new Date().toISOString().split('T')[0],
  expired: false,
  days_until_expiration: 0,
  verified_by: 'test-verified_by',
  verified_date: new Date().toISOString().split('T')[0],
  verification_notes: 'test-verification_notes',
  requires_signature: false,
  signature_status: 'not_required',
  signed_by: 'test-signed_by',
  signature_date: null,
  signature_ip_address: 'test-signature_ip_address',
  signature_method: 'wet_signature',
  signature_envelope_id: 'test-signature_envelope_id',
  document_version: 0,
  replaces_document_id: 'test-replaces_document_id',
  tags: null,
  confidential: false,
    ...overrides
  };
}

export function createDocumentList(count: number, overrides?: Partial<CreateDocument>): CreateDocument[] {
  return Array.from({ length: count }, (_, i) =>
    createDocumentData({ ...overrides })
  );
}
