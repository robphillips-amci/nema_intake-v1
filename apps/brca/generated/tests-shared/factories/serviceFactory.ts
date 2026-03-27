import type { CreateService } from '../../api/schemas/Service';

export function createServiceData(overrides?: Partial<CreateService>): CreateService {
  return {
  service_number: 'test-service_number',
  service_category: 'emergency_assistance',
  service_type: 'test-service_type',
  service_date: new Date().toISOString().split('T')[0],
  quantity: null,
  unit: 'test-unit',
  dollar_value: null,
  funding_source: 'csbg',
  provided_by: 'test-provided_by',
  location: 'office',
  description: 'test-description',
  outcome: 'test-outcome',
  follow_up_needed: false,
  follow_up_date: new Date().toISOString().split('T')[0],
    ...overrides
  };
}

export function createServiceList(count: number, overrides?: Partial<CreateService>): CreateService[] {
  return Array.from({ length: count }, (_, i) =>
    createServiceData({ ...overrides })
  );
}
