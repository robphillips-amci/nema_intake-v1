// Generated: types/api-types.ts
// TypeScript type definitions for API entities

// Base entity types
export interface CostLineItem {
  project_worksheet_id: any;
  cost_type: 'labor' | 'equipment' | 'materials' | 'contract' | 'other';
  description: string;
  quantity: any;
  unit: string;
  unit_cost: any;
  total_cost?: any;
  personnel_id?: any;
  equipment_id?: any;
  date_of_work: string;
}

export interface DamageAssessment {
  assessment_id: string;
  facility_id: any;
  disaster_number: string;
  assessment_date: string;
  assessor_name: string;
  damage_category: 'none' | 'minor' | 'major' | 'destroyed';
  estimated_damage_cost?: any;
  damage_description: string;
  damage_photos?: string[];
  gps_coordinates?: any;
  in_designated_area?: boolean;
  preliminary_eligibility?: 'eligible' | 'questionable' | 'ineligible' | 'needs_ehp_review';
  recommended_category?: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';
  state: 'scheduled' | 'in_progress' | 'completed' | 'converted_to_pw';
}

export interface Documentation {
  project_worksheet_id: any;
  document_type: 'invoice' | 'payroll' | 'timesheets' | 'photos' | 'contracts' | 'force_account' | 'insurance_policy' | 'procurement' | 'other';
  file_name: string;
  file_reference: string;
  upload_date?: string;
  uploaded_by: string;
  description?: string;
}

export interface Equipment {
  equipment_id: string;
  description: string;
  make_model_year?: string;
  vin_serial?: string;
  fema_cost_code: string;
  fema_hourly_rate: any;
  ownership_status: 'owned' | 'leased' | 'rented';
  qr_tag_id?: string;
  condition_documentation?: string;
  normal_department?: string;
  state: 'available' | 'deployed' | 'maintenance' | 'retired';
}

export interface Facility {
  facility_id: string;
  facility_name: string;
  address: string;
  gps_coordinates: any;
  year_built?: number;
  facility_type: 'building' | 'road' | 'bridge' | 'utility' | 'park' | 'water_system' | 'wastewater' | 'other';
  replacement_value?: any;
  insurance_carrier?: string;
  insurance_coverage_amount?: any;
  has_flood_insurance?: boolean;
  flood_zone?: string;
  in_sfha?: boolean;
  historic_register_status?: 'listed' | 'eligible' | 'not_listed' | 'unknown';
  historic_register_id?: string;
  pre_disaster_photos?: string[];
  state: 'active' | 'damaged' | 'under_repair' | 'demolished';
}

export interface MutualAidAgreement {
  agreement_type: 'emac' | 'state_compact' | 'regional' | 'local';
  agreement_name: string;
  parties: string[];
  effective_date: string;
  expiration_date?: string;
  agreement_document: string;
  cost_reimbursement_terms?: string;
  resource_types_covered?: string[];
  notification_requirements?: string;
  insurance_liability_terms?: string;
  primary_contact_name: string;
  primary_contact_email: string;
  primary_contact_phone: string;
  state: 'draft' | 'executed' | 'active' | 'expired' | 'terminated';
}

export interface Personnel {
  employee_id: string;
  full_name: string;
  job_title: string;
  department: string;
  hourly_rate?: any;
  salary_annual?: any;
  budget_status: 'budgeted' | 'unbudgeted';
  employment_type: 'permanent' | 'temporary' | 'seasonal' | 'contract';
  normal_work_schedule?: any;
  fringe_rate_regular: any;
  fringe_rate_overtime: any;
  state: 'active' | 'inactive' | 'terminated';
}

export interface Policy {
  policy_type: 'pay' | 'procurement' | 'travel' | 'mutual_aid';
  policy_name: string;
  effective_date: string;
  policy_document: string;
  overtime_trigger_daily?: any;
  overtime_trigger_weekly?: any;
  hazard_pay_criteria?: string;
  callback_pay_criteria?: string;
  micropurchase_threshold?: any;
  simplified_acquisition_threshold?: any;
  has_contingency_clause?: boolean;
  uniformly_applied?: boolean;
  ai_validation_results?: any;
  state: 'draft' | 'active' | 'superseded';
}

export interface ProjectWorksheet {
  pw_number: string;
  disaster_number: string;
  fema_pa_id: string;
  project_title: string;
  damage_description: string;
  scope_of_work: string;
  category: 'a_debris_removal' | 'b_emergency_protective' | 'c_roads_bridges' | 'd_water_control' | 'e_buildings_equipment' | 'f_utilities' | 'g_parks_recreation';
  project_size?: 'small' | 'large';
  estimated_cost: any;
  actual_cost?: any;
  federal_share_percentage?: any;
  incident_start_date: string;
  incident_end_date?: string;
  rpa_submission_deadline?: string;
  completion_deadline?: string;
  work_type: 'emergency' | 'permanent' | 'improved_project' | 'alternate_project';
  primary_facility_id?: any;
  state: 'draft' | 'ready_for_review' | 'submitted_to_fema' | 'under_fema_review' | 'obligated' | 'in_progress' | 'completed' | 'closed';
}

export interface SpecialConsideration {
  project_worksheet_id: any;
  consideration_type: 'insurance' | 'floodplain' | 'historic_property' | 'environmental' | 'procurement';
  status: 'flagged' | 'under_review' | 'cleared' | 'requires_action';
  description: string;
  required_action?: string;
  auto_generated?: boolean;
  state: 'flagged' | 'under_review' | 'cleared' | 'requires_action';
}

// Request types
export interface CreateCostLineItemRequest {
  project_worksheet_id?: any;
  cost_type?: 'labor' | 'equipment' | 'materials' | 'contract' | 'other';
  description?: string;
  quantity?: any;
  unit?: string;
  unit_cost?: any;
  total_cost?: any;
  personnel_id?: any;
  equipment_id?: any;
  date_of_work?: string;
}

export interface UpdateCostLineItemRequest {
  project_worksheet_id?: any;
  cost_type?: 'labor' | 'equipment' | 'materials' | 'contract' | 'other';
  description?: string;
  quantity?: any;
  unit?: string;
  unit_cost?: any;
  total_cost?: any;
  personnel_id?: any;
  equipment_id?: any;
  date_of_work?: string;
}

export interface CreateDamageAssessmentRequest {
  assessment_id?: string;
  facility_id?: any;
  disaster_number?: string;
  assessment_date?: string;
  assessor_name?: string;
  damage_category?: 'none' | 'minor' | 'major' | 'destroyed';
  estimated_damage_cost?: any;
  damage_description?: string;
  damage_photos?: string[];
  gps_coordinates?: any;
  in_designated_area?: boolean;
  preliminary_eligibility?: 'eligible' | 'questionable' | 'ineligible' | 'needs_ehp_review';
  recommended_category?: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';
}

export interface UpdateDamageAssessmentRequest {
  assessment_id?: string;
  facility_id?: any;
  disaster_number?: string;
  assessment_date?: string;
  assessor_name?: string;
  damage_category?: 'none' | 'minor' | 'major' | 'destroyed';
  estimated_damage_cost?: any;
  damage_description?: string;
  damage_photos?: string[];
  gps_coordinates?: any;
  in_designated_area?: boolean;
  preliminary_eligibility?: 'eligible' | 'questionable' | 'ineligible' | 'needs_ehp_review';
  recommended_category?: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';
}

export interface CreateDocumentationRequest {
  project_worksheet_id?: any;
  document_type?: 'invoice' | 'payroll' | 'timesheets' | 'photos' | 'contracts' | 'force_account' | 'insurance_policy' | 'procurement' | 'other';
  file_name?: string;
  file_reference?: string;
  upload_date?: string;
  uploaded_by?: string;
  description?: string;
}

export interface UpdateDocumentationRequest {
  project_worksheet_id?: any;
  document_type?: 'invoice' | 'payroll' | 'timesheets' | 'photos' | 'contracts' | 'force_account' | 'insurance_policy' | 'procurement' | 'other';
  file_name?: string;
  file_reference?: string;
  upload_date?: string;
  uploaded_by?: string;
  description?: string;
}

export interface CreateEquipmentRequest {
  equipment_id?: string;
  description?: string;
  make_model_year?: string;
  vin_serial?: string;
  fema_cost_code?: string;
  fema_hourly_rate?: any;
  ownership_status?: 'owned' | 'leased' | 'rented';
  qr_tag_id?: string;
  condition_documentation?: string;
  normal_department?: string;
}

export interface UpdateEquipmentRequest {
  equipment_id?: string;
  description?: string;
  make_model_year?: string;
  vin_serial?: string;
  fema_cost_code?: string;
  fema_hourly_rate?: any;
  ownership_status?: 'owned' | 'leased' | 'rented';
  qr_tag_id?: string;
  condition_documentation?: string;
  normal_department?: string;
}

export interface CreateFacilityRequest {
  facility_id?: string;
  facility_name?: string;
  address?: string;
  gps_coordinates?: any;
  year_built?: number;
  facility_type?: 'building' | 'road' | 'bridge' | 'utility' | 'park' | 'water_system' | 'wastewater' | 'other';
  replacement_value?: any;
  insurance_carrier?: string;
  insurance_coverage_amount?: any;
  has_flood_insurance?: boolean;
  flood_zone?: string;
  in_sfha?: boolean;
  historic_register_status?: 'listed' | 'eligible' | 'not_listed' | 'unknown';
  historic_register_id?: string;
  pre_disaster_photos?: string[];
}

export interface UpdateFacilityRequest {
  facility_id?: string;
  facility_name?: string;
  address?: string;
  gps_coordinates?: any;
  year_built?: number;
  facility_type?: 'building' | 'road' | 'bridge' | 'utility' | 'park' | 'water_system' | 'wastewater' | 'other';
  replacement_value?: any;
  insurance_carrier?: string;
  insurance_coverage_amount?: any;
  has_flood_insurance?: boolean;
  flood_zone?: string;
  in_sfha?: boolean;
  historic_register_status?: 'listed' | 'eligible' | 'not_listed' | 'unknown';
  historic_register_id?: string;
  pre_disaster_photos?: string[];
}

export interface CreateMutualAidAgreementRequest {
  agreement_type?: 'emac' | 'state_compact' | 'regional' | 'local';
  agreement_name?: string;
  parties?: string[];
  effective_date?: string;
  expiration_date?: string;
  agreement_document?: string;
  cost_reimbursement_terms?: string;
  resource_types_covered?: string[];
  notification_requirements?: string;
  insurance_liability_terms?: string;
  primary_contact_name?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
}

export interface UpdateMutualAidAgreementRequest {
  agreement_type?: 'emac' | 'state_compact' | 'regional' | 'local';
  agreement_name?: string;
  parties?: string[];
  effective_date?: string;
  expiration_date?: string;
  agreement_document?: string;
  cost_reimbursement_terms?: string;
  resource_types_covered?: string[];
  notification_requirements?: string;
  insurance_liability_terms?: string;
  primary_contact_name?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
}

export interface CreatePersonnelRequest {
  employee_id?: string;
  full_name?: string;
  job_title?: string;
  department?: string;
  hourly_rate?: any;
  salary_annual?: any;
  budget_status?: 'budgeted' | 'unbudgeted';
  employment_type?: 'permanent' | 'temporary' | 'seasonal' | 'contract';
  normal_work_schedule?: any;
  fringe_rate_regular?: any;
  fringe_rate_overtime?: any;
}

export interface UpdatePersonnelRequest {
  employee_id?: string;
  full_name?: string;
  job_title?: string;
  department?: string;
  hourly_rate?: any;
  salary_annual?: any;
  budget_status?: 'budgeted' | 'unbudgeted';
  employment_type?: 'permanent' | 'temporary' | 'seasonal' | 'contract';
  normal_work_schedule?: any;
  fringe_rate_regular?: any;
  fringe_rate_overtime?: any;
}

export interface CreatePolicyRequest {
  policy_type?: 'pay' | 'procurement' | 'travel' | 'mutual_aid';
  policy_name?: string;
  effective_date?: string;
  policy_document?: string;
  overtime_trigger_daily?: any;
  overtime_trigger_weekly?: any;
  hazard_pay_criteria?: string;
  callback_pay_criteria?: string;
  micropurchase_threshold?: any;
  simplified_acquisition_threshold?: any;
  has_contingency_clause?: boolean;
  uniformly_applied?: boolean;
  ai_validation_results?: any;
}

export interface UpdatePolicyRequest {
  policy_type?: 'pay' | 'procurement' | 'travel' | 'mutual_aid';
  policy_name?: string;
  effective_date?: string;
  policy_document?: string;
  overtime_trigger_daily?: any;
  overtime_trigger_weekly?: any;
  hazard_pay_criteria?: string;
  callback_pay_criteria?: string;
  micropurchase_threshold?: any;
  simplified_acquisition_threshold?: any;
  has_contingency_clause?: boolean;
  uniformly_applied?: boolean;
  ai_validation_results?: any;
}

export interface CreateProjectWorksheetRequest {
  pw_number?: string;
  disaster_number?: string;
  fema_pa_id?: string;
  project_title?: string;
  damage_description?: string;
  scope_of_work?: string;
  category?: 'a_debris_removal' | 'b_emergency_protective' | 'c_roads_bridges' | 'd_water_control' | 'e_buildings_equipment' | 'f_utilities' | 'g_parks_recreation';
  project_size?: 'small' | 'large';
  estimated_cost?: any;
  actual_cost?: any;
  federal_share_percentage?: any;
  incident_start_date?: string;
  incident_end_date?: string;
  rpa_submission_deadline?: string;
  completion_deadline?: string;
  work_type?: 'emergency' | 'permanent' | 'improved_project' | 'alternate_project';
  primary_facility_id?: any;
}

export interface UpdateProjectWorksheetRequest {
  pw_number?: string;
  disaster_number?: string;
  fema_pa_id?: string;
  project_title?: string;
  damage_description?: string;
  scope_of_work?: string;
  category?: 'a_debris_removal' | 'b_emergency_protective' | 'c_roads_bridges' | 'd_water_control' | 'e_buildings_equipment' | 'f_utilities' | 'g_parks_recreation';
  project_size?: 'small' | 'large';
  estimated_cost?: any;
  actual_cost?: any;
  federal_share_percentage?: any;
  incident_start_date?: string;
  incident_end_date?: string;
  rpa_submission_deadline?: string;
  completion_deadline?: string;
  work_type?: 'emergency' | 'permanent' | 'improved_project' | 'alternate_project';
  primary_facility_id?: any;
}

export interface CreateSpecialConsiderationRequest {
  project_worksheet_id?: any;
  consideration_type?: 'insurance' | 'floodplain' | 'historic_property' | 'environmental' | 'procurement';
  status?: 'flagged' | 'under_review' | 'cleared' | 'requires_action';
  description?: string;
  required_action?: string;
  auto_generated?: boolean;
}

export interface UpdateSpecialConsiderationRequest {
  project_worksheet_id?: any;
  consideration_type?: 'insurance' | 'floodplain' | 'historic_property' | 'environmental' | 'procurement';
  status?: 'flagged' | 'under_review' | 'cleared' | 'requires_action';
  description?: string;
  required_action?: string;
  auto_generated?: boolean;
}

// Response types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Error types
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}
