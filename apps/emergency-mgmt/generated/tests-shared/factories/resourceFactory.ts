import type { CreateResource } from '../../api/schemas/Resource';

export function createResourceData(overrides?: Partial<CreateResource>): CreateResource {
  return {
  name: 'test-name',
  type: 'vehicle',
  quantity: 0,
  location_ref: '00000000-0000-0000-0000-000000000000',
  incident_ref: '00000000-0000-0000-0000-000000000000',
    ...overrides
  };
}

export function createResourceList(count: number, overrides?: Partial<CreateResource>): CreateResource[] {
  return Array.from({ length: count }, (_, i) =>
    createResourceData({ ...overrides })
  );
}
