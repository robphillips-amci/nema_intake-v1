import type { CreateWeatherizationProject } from '../../api/schemas/WeatherizationProject';

export function createWeatherizationProjectData(overrides?: Partial<CreateWeatherizationProject>): CreateWeatherizationProject {
  return {
  project_number: 'test-project_number',
  property_address: 'test-property_address',
  property_type: 'single_family',
  homeowner_name: 'test-homeowner_name',
  ownership_verified: false,
  year_built: 0,
  square_footage: 0,
  heating_fuel: 'natural_gas',
  application_date: new Date().toISOString().split('T')[0],
  audit_scheduled_date: new Date().toISOString().split('T')[0],
  audit_completed_date: new Date().toISOString().split('T')[0],
  auditor_name: 'test-auditor_name',
  blower_door_pre_cfm: null,
  blower_door_post_cfm: null,
  estimated_energy_savings_kwh: null,
  estimated_energy_savings_therms: null,
  estimated_cost_savings_annual: null,
  measures: null,
  total_estimated_cost: null,
  total_actual_cost: null,
  safety_issues: null,
  contractor_id: 'test-contractor_id',
  contractor_name: 'test-contractor_name',
  work_order_issued_date: new Date().toISOString().split('T')[0],
  work_start_date: new Date().toISOString().split('T')[0],
  work_completion_date: new Date().toISOString().split('T')[0],
  homeowner_signed_completion: false,
  qc_inspector_name: 'test-qc_inspector_name',
  qc_inspection_date: new Date().toISOString().split('T')[0],
  qc_passed: false,
  qc_issues: 'test-qc_issues',
  qc_issues_resolved: false,
  payment_status: 'not_started',
  invoice_amount: null,
  invoice_date: new Date().toISOString().split('T')[0],
  payment_date: new Date().toISOString().split('T')[0],
  funding_source: 'weatherization_doe',
  status: 'applied',
  cancellation_reason: 'test-cancellation_reason',
    ...overrides
  };
}

export function createWeatherizationProjectList(count: number, overrides?: Partial<CreateWeatherizationProject>): CreateWeatherizationProject[] {
  return Array.from({ length: count }, (_, i) =>
    createWeatherizationProjectData({ ...overrides })
  );
}
