import type { CreateDisasterEvent } from '../../api/schemas/DisasterEvent';

export function createDisasterEventData(overrides?: Partial<CreateDisasterEvent>): CreateDisasterEvent {
  return {
  disaster_number: 'test-disaster_number',
  disaster_name: 'test-disaster_name',
  disaster_type: 'hurricane',
  state_abbr: 'test-state_abbr',
  declared_counties: null,
  declaration_date: new Date().toISOString().split('T')[0],
  incident_period_start: new Date().toISOString().split('T')[0],
  incident_period_end: new Date().toISOString().split('T')[0],
  intake_open_date: new Date().toISOString().split('T')[0],
  intake_close_date: new Date().toISOString().split('T')[0],
  fema_ia_available: false,
  sba_loans_available: false,
  welcome_message: 'test-welcome_message',
  contact_phone: 'test-contact_phone',
  drc_locations: null,
  is_active: false,
    ...overrides
  };
}

export function createDisasterEventList(count: number, overrides?: Partial<CreateDisasterEvent>): CreateDisasterEvent[] {
  return Array.from({ length: count }, (_, i) =>
    createDisasterEventData({ ...overrides })
  );
}
