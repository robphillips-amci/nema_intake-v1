import type { CreatePersonnel } from '../../api/schemas/Personnel';

export function createPersonnelData(overrides?: Partial<CreatePersonnel>): CreatePersonnel {
  return {
  employee_id: 'test-employee_id',
  full_name: 'test-full_name',
  job_title: 'test-job_title',
  department: 'test-department',
  hourly_rate: null,
  salary_annual: null,
  budget_status: 'budgeted',
  employment_type: 'permanent',
  normal_work_schedule: null,
  fringe_rate_regular: null,
  fringe_rate_overtime: null,
    ...overrides
  };
}

export function createPersonnelList(count: number, overrides?: Partial<CreatePersonnel>): CreatePersonnel[] {
  return Array.from({ length: count }, (_, i) =>
    createPersonnelData({ ...overrides })
  );
}
