import type { CreateProjectWorksheet } from '../../api/schemas/ProjectWorksheet';

export function createProjectWorksheetData(overrides?: Partial<CreateProjectWorksheet>): CreateProjectWorksheet {
  return {
  pw_number: 'test-pw_number',
  disaster_number: 'test-disaster_number',
  fema_pa_id: 'test-fema_pa_id',
  project_title: 'test-project_title',
  damage_description: 'test-damage_description',
  scope_of_work: 'test-scope_of_work',
  category: 'a_debris_removal',
  project_size: 'small',
  estimated_cost: null,
  actual_cost: null,
  federal_share_percentage: null,
  incident_start_date: new Date().toISOString().split('T')[0],
  incident_end_date: new Date().toISOString().split('T')[0],
  rpa_submission_deadline: new Date().toISOString().split('T')[0],
  completion_deadline: new Date().toISOString().split('T')[0],
  work_type: 'emergency',
  primary_facility_id: null,
    ...overrides
  };
}

export function createProjectWorksheetList(count: number, overrides?: Partial<CreateProjectWorksheet>): CreateProjectWorksheet[] {
  return Array.from({ length: count }, (_, i) =>
    createProjectWorksheetData({ ...overrides })
  );
}
