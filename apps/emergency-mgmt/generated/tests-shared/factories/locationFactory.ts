import type { CreateLocation } from '../../api/schemas/Location';

export function createLocationData(overrides?: Partial<CreateLocation>): CreateLocation {
  return {
  name: 'test-name',
  address: 'test-address',
  coordinates: null,
  capacity: 0,
  type: 'shelter',
    ...overrides
  };
}

export function createLocationList(count: number, overrides?: Partial<CreateLocation>): CreateLocation[] {
  return Array.from({ length: count }, (_, i) =>
    createLocationData({ ...overrides })
  );
}
