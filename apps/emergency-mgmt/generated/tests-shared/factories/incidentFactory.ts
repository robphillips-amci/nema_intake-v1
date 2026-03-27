import type { CreateIncident } from '../../api/schemas/Incident';

export function createIncidentData(overrides?: Partial<CreateIncident>): CreateIncident {
  return {
  title: 'test-title',
  description: 'test-description',
  severity: 'low',
  location: 'test-location',
    ...overrides
  };
}

export function createIncidentList(count: number, overrides?: Partial<CreateIncident>): CreateIncident[] {
  return Array.from({ length: count }, (_, i) =>
    createIncidentData({ ...overrides })
  );
}
