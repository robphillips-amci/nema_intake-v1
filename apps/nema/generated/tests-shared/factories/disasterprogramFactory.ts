import type { CreateDisasterProgram } from '../../api/schemas/DisasterProgram';

export function createDisasterProgramData(overrides?: Partial<CreateDisasterProgram>): CreateDisasterProgram {
  return {
  disaster_event_id: null,
  program_id: null,
  is_active: false,
  custom_eligibility_rules: null,
  funding_available: null,
  funding_used: null,
  max_applications: 0,
  current_applications: 0,
  priority_order: 0,
  custom_instructions: 'test-custom_instructions',
  application_deadline: new Date().toISOString().split('T')[0],
    ...overrides
  };
}

export function createDisasterProgramList(count: number, overrides?: Partial<CreateDisasterProgram>): CreateDisasterProgram[] {
  return Array.from({ length: count }, (_, i) =>
    createDisasterProgramData({ ...overrides })
  );
}
