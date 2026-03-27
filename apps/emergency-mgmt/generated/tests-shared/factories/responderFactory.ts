import type { CreateResponder } from '../../api/schemas/Responder';

export function createResponderData(overrides?: Partial<CreateResponder>): CreateResponder {
  return {
  user_id: '00000000-0000-0000-0000-000000000000',
  certifications: null,
  specialties: null,
  availability_status: 'available',
  contact_number: 'test-contact_number',
    ...overrides
  };
}

export function createResponderList(count: number, overrides?: Partial<CreateResponder>): CreateResponder[] {
  return Array.from({ length: count }, (_, i) =>
    createResponderData({ ...overrides })
  );
}
