import type { CreateIncidentUpdate } from '../../api/schemas/IncidentUpdate';

export function createIncidentUpdateData(overrides?: Partial<CreateIncidentUpdate>): CreateIncidentUpdate {
  return {
  incident_ref: '00000000-0000-0000-0000-000000000000',
  update_text: 'test-update_text',
  update_type: 'status_change',
  visibility: 'internal',
    ...overrides
  };
}

export function createIncidentUpdateList(count: number, overrides?: Partial<CreateIncidentUpdate>): CreateIncidentUpdate[] {
  return Array.from({ length: count }, (_, i) =>
    createIncidentUpdateData({ ...overrides })
  );
}
