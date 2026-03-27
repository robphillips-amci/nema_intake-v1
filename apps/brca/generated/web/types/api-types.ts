// Generated: types/api-types.ts
// TypeScript type definitions for API entities

// Base entity types
export interface Application {
  application_number: string;
  application_date: string;
  application_method: 'in_person' | 'kiosk' | 'online_portal' | 'phone' | 'mail';
  programs_requested: string[];
  priority_score?: number;
  homeless_points?: number;
  foster_child_points?: number;
  working_parent_points?: number;
  over_income_points?: number;
  referral_source?: string;
  status: 'draft' | 'submitted' | 'under_review' | 'documents_needed' | 'eligibility_determined' | 'approved' | 'denied' | 'withdrawn';
  submission_complete: boolean;
  reviewed_by?: string;
  reviewed_date?: string;
  determination_date?: string;
  determination_letter_sent?: boolean;
  determination_letter_sent_date?: string;
  notes?: string;
  state: 'draft' | 'submitted' | 'under_review' | 'documents_needed' | 'eligibility_determined' | 'approved' | 'denied' | 'withdrawn';
}

export interface ChildcareEnrollment {
  child_id: string;
  program_specific_type: 'head_start' | 'early_head_start' | 'nc_pre_k' | 'licensed_daycare';
  funded_slot_type: 'head_start_100' | 'early_head_start_100' | 'nc_pre_k_state' | 'head_start_10_over_income' | 'private_pay' | 'blended';
  classroom_id?: string;
  classroom_name?: string;
  primary_teacher?: string;
  schedule?: any;
  transportation?: any;
  authorized_pickups?: string[];
  special_needs?: any;
  allergies?: string[];
  dietary_restrictions?: string[];
  health_requirements_met?: any;
  consents?: any;
  parent_engagement?: any;
  child_outcomes?: any;
  attendance_summary?: any;
  meals_summary?: any;
  tuition_amount_monthly?: any;
  tuition_payment_status?: 'not_applicable' | 'current' | 'past_due' | 'payment_plan';
  state: 'waitlisted' | 'enrolled' | 'active' | 'inactive_summer_break' | 'inactive_medical_leave' | 'completed' | 'withdrawn' | 'terminated';
}

export interface Document {
  document_number: string;
  document_type: 'id_drivers_license' | 'id_state_id' | 'birth_certificate' | 'social_security_card' | 'income_proof_paystub' | 'income_proof_tax_return' | 'income_proof_benefit_letter' | 'immunization_record' | 'medical_exam' | 'dental_exam' | 'iep' | 'ifsp' | 'consent_photo_video' | 'consent_medical_treatment' | 'consent_information_sharing' | 'consent_background_check' | 'application_form' | 'enrollment_form' | 'home_visit_report' | 'inspection_report' | 'weatherization_audit' | 'weatherization_work_order' | 'contractor_invoice' | 'lease_agreement' | 'income_certification_hud' | 'approval_letter' | 'denial_letter' | 'referral_letter' | 'volunteer_agreement' | 'background_check_result' | 'training_certificate' | 'photo_before' | 'photo_after' | 'other';
  document_category: 'identification' | 'income_verification' | 'health_medical' | 'consent_permission' | 'application_enrollment' | 'case_notes' | 'inspection_audit' | 'financial' | 'legal' | 'correspondence' | 'photo' | 'other';
  file_name: string;
  file_path: string;
  file_size_bytes: number;
  mime_type: string;
  uploaded_by: string;
  upload_date: string;
  upload_method: 'staff_upload' | 'kiosk_scan' | 'kiosk_photo' | 'online_portal' | 'email' | 'scanned_paper';
  description?: string;
  document_date?: string;
  expiration_date?: string;
  expired?: boolean;
  days_until_expiration?: number;
  verified_by?: string;
  verified_date?: string;
  verification_notes?: string;
  requires_signature: boolean;
  signature_status?: 'not_required' | 'pending' | 'signed' | 'declined';
  signed_by?: string;
  signature_date?: string;
  signature_ip_address?: string;
  signature_method?: 'wet_signature' | 'tablet_signature' | 'docusign' | 'adobe_sign' | 'online_portal';
  signature_envelope_id?: string;
  document_version: number;
  replaces_document_id?: string;
  tags?: string[];
  confidential: boolean;
}

export interface EligibilityDetermination {
  determination_number: string;
  household_id: any;
  person_id?: any;
  program_id: any;
  application_id?: any;
  determination_date: string;
  status: 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'pending_verification' | 'pending_documents' | 'expired';
  determination_method: 'automated' | 'manual_override' | 'categorical';
  determined_by?: any;
  rule_results: any;
  rules_passed: number;
  rules_failed: number;
  rules_total: number;
  eligibility_reasons: string[];
  categorical_basis?: 'snap_recipient' | 'tanf_recipient' | 'ssi_recipient' | 'homeless' | 'foster_child' | 'veteran';
  income_data_snapshot?: any;
  household_data_snapshot?: any;
  person_data_snapshot?: any;
  fpl_used?: any;
  income_as_fpl_percent?: any;
  effective_date: string;
  expiration_date?: string;
  override_reason?: string;
  notes?: string;
  state: 'pending_verification' | 'pending_documents' | 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'expired';
}

export interface EligibilityRule {
  rule_code: string;
  name: string;
  description: string;
  program_id: any;
  rule_type: 'income_fpl_percent' | 'income_absolute' | 'age_range' | 'age_minimum' | 'age_maximum' | 'household_size' | 'county' | 'relationship' | 'role' | 'boolean_flag' | 'categorical' | 'homeowner_status' | 'custom';
  applies_to: 'household' | 'person';
  field_path: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'greater_than_or_equal' | 'less_than' | 'less_than_or_equal' | 'between' | 'in' | 'not_in' | 'is_true' | 'is_false' | 'fpl_percent_lte';
  value?: string;
  value_min?: string;
  value_max?: string;
  values?: string[];
  rule_logic: string;
  failure_message: string;
  success_message: string;
  priority_order: number;
  is_active: boolean;
  effective_date?: string;
  expiration_date?: string;
}

export interface Enrollment {
  enrollment_number: string;
  program_type: 'head_start' | 'early_head_start' | 'nc_pre_k' | 'daycare' | 'csbg_case_management' | 'energy_assistance' | 'weatherization' | 'senior_meals_home_delivered' | 'senior_meals_congregate' | 'adult_day_care' | 'affordable_housing' | 'volunteer_foster_grandparent' | 'volunteer_scsep';
  program_year: string;
  funding_source: 'federal_head_start' | 'nc_pre_k' | 'csbg' | 'liheap' | 'weatherization_doe' | 'weatherization_liheap' | 'older_americans_act' | 'cdbg' | 'senior_corps_fgp' | 'scsep' | 'private_pay';
  start_date: string;
  end_date?: string;
  planned_end_date?: string;
  status: 'waitlisted' | 'enrolled' | 'active' | 'inactive' | 'completed' | 'withdrawn' | 'terminated';
  waitlist_date?: string;
  waitlist_rank?: number;
  enrollment_reason?: string;
  exit_reason?: 'program_completed' | 'moved_out_of_area' | 'family_request' | 'enrolled_in_school' | 'over_income' | 'attendance_issues' | 'behavior_issues' | 'deceased' | 'other';
  exit_reason_detail?: string;
  milestones?: string[];
  recertification_due_date?: string;
  recertification_status?: 'current' | 'due_soon' | 'overdue' | 'in_progress';
  state: 'waitlisted' | 'enrolled' | 'active' | 'inactive' | 'completed' | 'withdrawn' | 'terminated';
}

export interface FamilyCase {
  case_number: string;
  case_type: 'comprehensive_case_management' | 'emergency_assistance' | 'employment_services' | 'education_support' | 'housing_counseling' | 'crisis_intervention';
  open_date: string;
  close_date?: string;
  status: 'intake' | 'active' | 'inactive' | 'closed_successful' | 'closed_unsuccessful' | 'closed_moved' | 'closed_unresponsive';
  presenting_needs?: string[];
  initial_assessment_date?: string;
  initial_assessment_notes?: string;
  family_strengths?: string;
  barriers?: string[];
  goals?: string[];
  baseline_snapshot?: any;
  outcomes_achieved?: string[];
  last_contact_date?: string;
  contact_frequency?: 'weekly' | 'bi_weekly' | 'monthly' | 'quarterly' | 'as_needed';
  next_scheduled_contact?: string;
  closure_reason?: 'goals_achieved' | 'moved_out_of_area' | 'no_longer_eligible' | 'client_unresponsive' | 'client_declined_services' | 'referred_to_other_agency';
  closure_notes?: string;
  follow_up_date?: string;
  state: 'intake' | 'active' | 'inactive' | 'closed_successful' | 'closed_unsuccessful' | 'closed_moved' | 'closed_unresponsive';
}

export interface Household {
  household_number: string;
  primary_address: string;
  mailing_address?: string;
  phone_primary: string;
  phone_secondary?: string;
  email?: string;
  preferred_contact_method: 'phone' | 'text' | 'email' | 'mail';
  preferred_language: 'english' | 'spanish' | 'other';
  other_language?: string;
  household_size: number;
  total_annual_income: any;
  income_verified_date?: string;
  income_verification_expiry?: string;
  county: string;
  homeless: boolean;
  veteran_household: boolean;
  receives_snap: boolean;
  receives_tanf: boolean;
  receives_ssi: boolean;
  consent_share_information: boolean;
  consent_date?: string;
  status: 'active' | 'inactive' | 'archived';
  state: 'active' | 'inactive' | 'archived';
}

export interface Person {
  first_name: string;
  middle_name?: string;
  last_name: string;
  suffix?: string;
  date_of_birth: string;
  age?: number;
  ssn?: string;
  gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  race?: string[];
  ethnicity?: 'hispanic_latino' | 'not_hispanic_latino';
  relationship_to_head: 'head_of_household' | 'spouse' | 'partner' | 'child' | 'parent' | 'grandparent' | 'grandchild' | 'sibling' | 'other_relative' | 'unrelated';
  roles?: string[];
  primary_language: 'english' | 'spanish' | 'other';
  disabled?: boolean;
  disability_type?: string[];
  foster_child?: boolean;
  homeless?: boolean;
  veteran?: boolean;
  email?: string;
  phone?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
}

export interface Program {
  program_code: string;
  name: string;
  description: string;
  program_type: 'head_start' | 'early_head_start' | 'nc_prek' | 'daycare' | 'csbg' | 'energy_assistance' | 'weatherization' | 'senior_meals_home' | 'senior_meals_congregate' | 'adult_day_care' | 'affordable_housing' | 'volunteer_fgp' | 'volunteer_scsep';
  category: 'early_childhood' | 'energy' | 'housing' | 'senior_services' | 'case_management' | 'volunteer';
  eligibility_summary: string;
  applies_to: 'household' | 'person';
  person_role_filter?: string[];
  funding_source: 'federal_head_start' | 'nc_prek' | 'csbg' | 'liheap' | 'weatherization_doe' | 'older_americans_act' | 'cdbg' | 'senior_corps_fgp' | 'scsep' | 'private_pay' | 'other';
  application_period: 'year_round' | 'seasonal' | 'waitlist_only';
  application_open_date?: string;
  application_close_date?: string;
  max_enrollment?: number;
  current_enrollment?: number;
  waitlist_enabled: boolean;
  required_documents?: string[];
  income_limit_fpl_percent?: number;
  categorical_eligibility?: string[];
  is_active: boolean;
  status: 'active' | 'suspended' | 'discontinued';
  state: 'active' | 'suspended' | 'discontinued';
}

export interface Referral {
  referral_number: string;
  referral_date: string;
  referred_to_organization: string;
  organization_contact_name?: string;
  organization_phone?: string;
  organization_email?: string;
  service_needed: string;
  service_category: 'mental_health' | 'domestic_violence' | 'substance_abuse' | 'legal_aid' | 'healthcare' | 'food_pantry' | 'clothing' | 'job_training' | 'housing' | 'utility_assistance' | 'transportation' | 'disability_services' | 'other';
  urgency: 'routine' | 'soon' | 'urgent' | 'emergency';
  referral_method: 'phone_call' | 'email' | 'fax' | 'warm_handoff' | 'letter' | 'online_form';
  information_shared?: string;
  consent_obtained: boolean;
  consent_date?: string;
  status: 'pending' | 'contacted_agency' | 'family_contacted_agency' | 'appointment_scheduled' | 'services_received' | 'declined_by_family' | 'agency_unable_to_serve' | 'no_follow_up';
  family_followed_up?: boolean;
  appointment_date?: string;
  services_received?: boolean;
  outcome?: string;
  follow_up_date?: string;
  notes?: string;
  state: 'pending' | 'contacted_agency' | 'family_contacted_agency' | 'appointment_scheduled' | 'services_received' | 'declined_by_family' | 'agency_unable_to_serve' | 'no_follow_up';
}

export interface Service {
  service_number: string;
  service_category: 'emergency_assistance' | 'employment_services' | 'education_services' | 'income_management' | 'housing_services' | 'health_services' | 'nutrition_services' | 'childcare_services' | 'senior_services' | 'transportation' | 'legal_services' | 'crisis_intervention' | 'other';
  service_type: string;
  service_date: string;
  quantity?: any;
  unit?: string;
  dollar_value?: any;
  funding_source: 'csbg' | 'liheap_energy_assistance' | 'liheap_weatherization' | 'head_start' | 'older_americans_act' | 'cdbg' | 'other_federal' | 'state' | 'local' | 'private_donation';
  provided_by: string;
  location?: 'office' | 'home_visit' | 'community_site' | 'phone' | 'online' | 'other';
  description?: string;
  outcome?: string;
  follow_up_needed?: boolean;
  follow_up_date?: string;
}

export interface Task {
  task_number: string;
  subject: string;
  description?: string;
  task_type: 'follow_up' | 'documentation' | 'recertification' | 'inspection' | 'home_visit' | 'appointment_scheduling' | 'approval_required' | 'deadline_approaching' | 'system_generated' | 'manual';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'waiting' | 'completed' | 'cancelled';
  created_date: string;
  created_by: string;
  due_date?: string;
  days_until_due?: number;
  overdue?: boolean;
  completed_date?: string;
  completed_by?: string;
  completion_notes?: string;
  waiting_reason?: string;
  escalated?: boolean;
  escalated_to?: string;
  escalation_date?: string;
  state: 'pending' | 'in_progress' | 'waiting' | 'completed' | 'cancelled';
}

export interface Volunteer {
  volunteer_number: string;
  volunteer_type: 'foster_grandparent_program' | 'scsep' | 'head_start_parent' | 'general_volunteer';
  application_date: string;
  start_date?: string;
  end_date?: string;
  status: 'applied' | 'background_check_pending' | 'training' | 'active' | 'inactive_temporary' | 'inactive_medical_leave' | 'completed' | 'withdrawn' | 'terminated';
  background_check_status: 'not_started' | 'pending' | 'cleared' | 'concerns' | 'failed';
  background_check_date?: string;
  background_check_expiration?: string;
  skills_interests?: string[];
  availability?: any;
  placements?: string[];
  training_completed?: string[];
  required_training_complete?: boolean;
  hours_summary?: any;
  stipend_eligible: boolean;
  stipend_amount_monthly?: any;
  hourly_wage?: any;
  recognition_awards?: string[];
  exit_reason?: 'program_completed' | 'moved_away' | 'health_reasons' | 'schedule_conflict' | 'found_employment' | 'personal_reasons' | 'deceased' | 'policy_violation';
  exit_notes?: string;
  state: 'applied' | 'background_check_pending' | 'training' | 'active' | 'inactive_temporary' | 'inactive_medical_leave' | 'completed' | 'withdrawn' | 'terminated';
}

export interface WeatherizationProject {
  project_number: string;
  property_address: string;
  property_type: 'single_family' | 'manufactured_home' | 'multi_family' | 'apartment';
  homeowner_name: string;
  ownership_verified: boolean;
  year_built?: number;
  square_footage?: number;
  heating_fuel?: 'natural_gas' | 'electricity' | 'propane' | 'fuel_oil' | 'wood' | 'other';
  application_date: string;
  audit_scheduled_date?: string;
  audit_completed_date?: string;
  auditor_name?: string;
  blower_door_pre_cfm?: any;
  blower_door_post_cfm?: any;
  estimated_energy_savings_kwh?: any;
  estimated_energy_savings_therms?: any;
  estimated_cost_savings_annual?: any;
  measures?: string[];
  total_estimated_cost?: any;
  total_actual_cost?: any;
  safety_issues?: string[];
  contractor_id?: string;
  contractor_name?: string;
  work_order_issued_date?: string;
  work_start_date?: string;
  work_completion_date?: string;
  homeowner_signed_completion?: boolean;
  qc_inspector_name?: string;
  qc_inspection_date?: string;
  qc_passed?: boolean;
  qc_issues?: string;
  qc_issues_resolved?: boolean;
  payment_status?: 'not_started' | 'invoice_received' | 'invoice_approved' | 'payment_pending' | 'paid';
  invoice_amount?: any;
  invoice_date?: string;
  payment_date?: string;
  funding_source: 'weatherization_doe' | 'weatherization_liheap' | 'weatherization_combo';
  status: 'applied' | 'audit_scheduled' | 'audited' | 'approved' | 'contractor_assigned' | 'work_in_progress' | 'work_completed' | 'qc_inspection_scheduled' | 'qc_passed' | 'qc_failed' | 'payment_approved' | 'closed' | 'cancelled';
  cancellation_reason?: string;
  state: 'applied' | 'audit_scheduled' | 'audited' | 'approved' | 'contractor_assigned' | 'work_in_progress' | 'work_completed' | 'qc_inspection_scheduled' | 'qc_passed' | 'qc_failed' | 'payment_approved' | 'closed' | 'cancelled';
}

// Request types
export interface CreateApplicationRequest {
  application_number?: string;
  application_date?: string;
  application_method?: 'in_person' | 'kiosk' | 'online_portal' | 'phone' | 'mail';
  programs_requested?: string[];
  priority_score?: number;
  homeless_points?: number;
  foster_child_points?: number;
  working_parent_points?: number;
  over_income_points?: number;
  referral_source?: string;
  status?: 'draft' | 'submitted' | 'under_review' | 'documents_needed' | 'eligibility_determined' | 'approved' | 'denied' | 'withdrawn';
  submission_complete?: boolean;
  reviewed_by?: string;
  reviewed_date?: string;
  determination_date?: string;
  determination_letter_sent?: boolean;
  determination_letter_sent_date?: string;
  notes?: string;
}

export interface UpdateApplicationRequest {
  application_number?: string;
  application_date?: string;
  application_method?: 'in_person' | 'kiosk' | 'online_portal' | 'phone' | 'mail';
  programs_requested?: string[];
  priority_score?: number;
  homeless_points?: number;
  foster_child_points?: number;
  working_parent_points?: number;
  over_income_points?: number;
  referral_source?: string;
  status?: 'draft' | 'submitted' | 'under_review' | 'documents_needed' | 'eligibility_determined' | 'approved' | 'denied' | 'withdrawn';
  submission_complete?: boolean;
  reviewed_by?: string;
  reviewed_date?: string;
  determination_date?: string;
  determination_letter_sent?: boolean;
  determination_letter_sent_date?: string;
  notes?: string;
}

export interface CreateChildcareEnrollmentRequest {
  child_id?: string;
  program_specific_type?: 'head_start' | 'early_head_start' | 'nc_pre_k' | 'licensed_daycare';
  funded_slot_type?: 'head_start_100' | 'early_head_start_100' | 'nc_pre_k_state' | 'head_start_10_over_income' | 'private_pay' | 'blended';
  classroom_id?: string;
  classroom_name?: string;
  primary_teacher?: string;
  schedule?: any;
  transportation?: any;
  authorized_pickups?: string[];
  special_needs?: any;
  allergies?: string[];
  dietary_restrictions?: string[];
  health_requirements_met?: any;
  consents?: any;
  parent_engagement?: any;
  child_outcomes?: any;
  attendance_summary?: any;
  meals_summary?: any;
  tuition_amount_monthly?: any;
  tuition_payment_status?: 'not_applicable' | 'current' | 'past_due' | 'payment_plan';
}

export interface UpdateChildcareEnrollmentRequest {
  child_id?: string;
  program_specific_type?: 'head_start' | 'early_head_start' | 'nc_pre_k' | 'licensed_daycare';
  funded_slot_type?: 'head_start_100' | 'early_head_start_100' | 'nc_pre_k_state' | 'head_start_10_over_income' | 'private_pay' | 'blended';
  classroom_id?: string;
  classroom_name?: string;
  primary_teacher?: string;
  schedule?: any;
  transportation?: any;
  authorized_pickups?: string[];
  special_needs?: any;
  allergies?: string[];
  dietary_restrictions?: string[];
  health_requirements_met?: any;
  consents?: any;
  parent_engagement?: any;
  child_outcomes?: any;
  attendance_summary?: any;
  meals_summary?: any;
  tuition_amount_monthly?: any;
  tuition_payment_status?: 'not_applicable' | 'current' | 'past_due' | 'payment_plan';
}

export interface CreateDocumentRequest {
  document_number?: string;
  document_type?: 'id_drivers_license' | 'id_state_id' | 'birth_certificate' | 'social_security_card' | 'income_proof_paystub' | 'income_proof_tax_return' | 'income_proof_benefit_letter' | 'immunization_record' | 'medical_exam' | 'dental_exam' | 'iep' | 'ifsp' | 'consent_photo_video' | 'consent_medical_treatment' | 'consent_information_sharing' | 'consent_background_check' | 'application_form' | 'enrollment_form' | 'home_visit_report' | 'inspection_report' | 'weatherization_audit' | 'weatherization_work_order' | 'contractor_invoice' | 'lease_agreement' | 'income_certification_hud' | 'approval_letter' | 'denial_letter' | 'referral_letter' | 'volunteer_agreement' | 'background_check_result' | 'training_certificate' | 'photo_before' | 'photo_after' | 'other';
  document_category?: 'identification' | 'income_verification' | 'health_medical' | 'consent_permission' | 'application_enrollment' | 'case_notes' | 'inspection_audit' | 'financial' | 'legal' | 'correspondence' | 'photo' | 'other';
  file_name?: string;
  file_path?: string;
  file_size_bytes?: number;
  mime_type?: string;
  uploaded_by?: string;
  upload_date?: string;
  upload_method?: 'staff_upload' | 'kiosk_scan' | 'kiosk_photo' | 'online_portal' | 'email' | 'scanned_paper';
  description?: string;
  document_date?: string;
  expiration_date?: string;
  expired?: boolean;
  days_until_expiration?: number;
  verified_by?: string;
  verified_date?: string;
  verification_notes?: string;
  requires_signature?: boolean;
  signature_status?: 'not_required' | 'pending' | 'signed' | 'declined';
  signed_by?: string;
  signature_date?: string;
  signature_ip_address?: string;
  signature_method?: 'wet_signature' | 'tablet_signature' | 'docusign' | 'adobe_sign' | 'online_portal';
  signature_envelope_id?: string;
  document_version?: number;
  replaces_document_id?: string;
  tags?: string[];
  confidential?: boolean;
}

export interface UpdateDocumentRequest {
  document_number?: string;
  document_type?: 'id_drivers_license' | 'id_state_id' | 'birth_certificate' | 'social_security_card' | 'income_proof_paystub' | 'income_proof_tax_return' | 'income_proof_benefit_letter' | 'immunization_record' | 'medical_exam' | 'dental_exam' | 'iep' | 'ifsp' | 'consent_photo_video' | 'consent_medical_treatment' | 'consent_information_sharing' | 'consent_background_check' | 'application_form' | 'enrollment_form' | 'home_visit_report' | 'inspection_report' | 'weatherization_audit' | 'weatherization_work_order' | 'contractor_invoice' | 'lease_agreement' | 'income_certification_hud' | 'approval_letter' | 'denial_letter' | 'referral_letter' | 'volunteer_agreement' | 'background_check_result' | 'training_certificate' | 'photo_before' | 'photo_after' | 'other';
  document_category?: 'identification' | 'income_verification' | 'health_medical' | 'consent_permission' | 'application_enrollment' | 'case_notes' | 'inspection_audit' | 'financial' | 'legal' | 'correspondence' | 'photo' | 'other';
  file_name?: string;
  file_path?: string;
  file_size_bytes?: number;
  mime_type?: string;
  uploaded_by?: string;
  upload_date?: string;
  upload_method?: 'staff_upload' | 'kiosk_scan' | 'kiosk_photo' | 'online_portal' | 'email' | 'scanned_paper';
  description?: string;
  document_date?: string;
  expiration_date?: string;
  expired?: boolean;
  days_until_expiration?: number;
  verified_by?: string;
  verified_date?: string;
  verification_notes?: string;
  requires_signature?: boolean;
  signature_status?: 'not_required' | 'pending' | 'signed' | 'declined';
  signed_by?: string;
  signature_date?: string;
  signature_ip_address?: string;
  signature_method?: 'wet_signature' | 'tablet_signature' | 'docusign' | 'adobe_sign' | 'online_portal';
  signature_envelope_id?: string;
  document_version?: number;
  replaces_document_id?: string;
  tags?: string[];
  confidential?: boolean;
}

export interface CreateEligibilityDeterminationRequest {
  determination_number?: string;
  household_id?: any;
  person_id?: any;
  program_id?: any;
  application_id?: any;
  determination_date?: string;
  status?: 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'pending_verification' | 'pending_documents' | 'expired';
  determination_method?: 'automated' | 'manual_override' | 'categorical';
  determined_by?: any;
  rule_results?: any;
  rules_passed?: number;
  rules_failed?: number;
  rules_total?: number;
  eligibility_reasons?: string[];
  categorical_basis?: 'snap_recipient' | 'tanf_recipient' | 'ssi_recipient' | 'homeless' | 'foster_child' | 'veteran';
  income_data_snapshot?: any;
  household_data_snapshot?: any;
  person_data_snapshot?: any;
  fpl_used?: any;
  income_as_fpl_percent?: any;
  effective_date?: string;
  expiration_date?: string;
  override_reason?: string;
  notes?: string;
}

export interface UpdateEligibilityDeterminationRequest {
  determination_number?: string;
  household_id?: any;
  person_id?: any;
  program_id?: any;
  application_id?: any;
  determination_date?: string;
  status?: 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'pending_verification' | 'pending_documents' | 'expired';
  determination_method?: 'automated' | 'manual_override' | 'categorical';
  determined_by?: any;
  rule_results?: any;
  rules_passed?: number;
  rules_failed?: number;
  rules_total?: number;
  eligibility_reasons?: string[];
  categorical_basis?: 'snap_recipient' | 'tanf_recipient' | 'ssi_recipient' | 'homeless' | 'foster_child' | 'veteran';
  income_data_snapshot?: any;
  household_data_snapshot?: any;
  person_data_snapshot?: any;
  fpl_used?: any;
  income_as_fpl_percent?: any;
  effective_date?: string;
  expiration_date?: string;
  override_reason?: string;
  notes?: string;
}

export interface CreateEligibilityRuleRequest {
  rule_code?: string;
  name?: string;
  description?: string;
  program_id?: any;
  rule_type?: 'income_fpl_percent' | 'income_absolute' | 'age_range' | 'age_minimum' | 'age_maximum' | 'household_size' | 'county' | 'relationship' | 'role' | 'boolean_flag' | 'categorical' | 'homeowner_status' | 'custom';
  applies_to?: 'household' | 'person';
  field_path?: string;
  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_than_or_equal' | 'less_than' | 'less_than_or_equal' | 'between' | 'in' | 'not_in' | 'is_true' | 'is_false' | 'fpl_percent_lte';
  value?: string;
  value_min?: string;
  value_max?: string;
  values?: string[];
  rule_logic?: string;
  failure_message?: string;
  success_message?: string;
  priority_order?: number;
  is_active?: boolean;
  effective_date?: string;
  expiration_date?: string;
}

export interface UpdateEligibilityRuleRequest {
  rule_code?: string;
  name?: string;
  description?: string;
  program_id?: any;
  rule_type?: 'income_fpl_percent' | 'income_absolute' | 'age_range' | 'age_minimum' | 'age_maximum' | 'household_size' | 'county' | 'relationship' | 'role' | 'boolean_flag' | 'categorical' | 'homeowner_status' | 'custom';
  applies_to?: 'household' | 'person';
  field_path?: string;
  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_than_or_equal' | 'less_than' | 'less_than_or_equal' | 'between' | 'in' | 'not_in' | 'is_true' | 'is_false' | 'fpl_percent_lte';
  value?: string;
  value_min?: string;
  value_max?: string;
  values?: string[];
  rule_logic?: string;
  failure_message?: string;
  success_message?: string;
  priority_order?: number;
  is_active?: boolean;
  effective_date?: string;
  expiration_date?: string;
}

export interface CreateEnrollmentRequest {
  enrollment_number?: string;
  program_type?: 'head_start' | 'early_head_start' | 'nc_pre_k' | 'daycare' | 'csbg_case_management' | 'energy_assistance' | 'weatherization' | 'senior_meals_home_delivered' | 'senior_meals_congregate' | 'adult_day_care' | 'affordable_housing' | 'volunteer_foster_grandparent' | 'volunteer_scsep';
  program_year?: string;
  funding_source?: 'federal_head_start' | 'nc_pre_k' | 'csbg' | 'liheap' | 'weatherization_doe' | 'weatherization_liheap' | 'older_americans_act' | 'cdbg' | 'senior_corps_fgp' | 'scsep' | 'private_pay';
  start_date?: string;
  end_date?: string;
  planned_end_date?: string;
  status?: 'waitlisted' | 'enrolled' | 'active' | 'inactive' | 'completed' | 'withdrawn' | 'terminated';
  waitlist_date?: string;
  waitlist_rank?: number;
  enrollment_reason?: string;
  exit_reason?: 'program_completed' | 'moved_out_of_area' | 'family_request' | 'enrolled_in_school' | 'over_income' | 'attendance_issues' | 'behavior_issues' | 'deceased' | 'other';
  exit_reason_detail?: string;
  milestones?: string[];
  recertification_due_date?: string;
  recertification_status?: 'current' | 'due_soon' | 'overdue' | 'in_progress';
}

export interface UpdateEnrollmentRequest {
  enrollment_number?: string;
  program_type?: 'head_start' | 'early_head_start' | 'nc_pre_k' | 'daycare' | 'csbg_case_management' | 'energy_assistance' | 'weatherization' | 'senior_meals_home_delivered' | 'senior_meals_congregate' | 'adult_day_care' | 'affordable_housing' | 'volunteer_foster_grandparent' | 'volunteer_scsep';
  program_year?: string;
  funding_source?: 'federal_head_start' | 'nc_pre_k' | 'csbg' | 'liheap' | 'weatherization_doe' | 'weatherization_liheap' | 'older_americans_act' | 'cdbg' | 'senior_corps_fgp' | 'scsep' | 'private_pay';
  start_date?: string;
  end_date?: string;
  planned_end_date?: string;
  status?: 'waitlisted' | 'enrolled' | 'active' | 'inactive' | 'completed' | 'withdrawn' | 'terminated';
  waitlist_date?: string;
  waitlist_rank?: number;
  enrollment_reason?: string;
  exit_reason?: 'program_completed' | 'moved_out_of_area' | 'family_request' | 'enrolled_in_school' | 'over_income' | 'attendance_issues' | 'behavior_issues' | 'deceased' | 'other';
  exit_reason_detail?: string;
  milestones?: string[];
  recertification_due_date?: string;
  recertification_status?: 'current' | 'due_soon' | 'overdue' | 'in_progress';
}

export interface CreateFamilyCaseRequest {
  case_number?: string;
  case_type?: 'comprehensive_case_management' | 'emergency_assistance' | 'employment_services' | 'education_support' | 'housing_counseling' | 'crisis_intervention';
  open_date?: string;
  close_date?: string;
  status?: 'intake' | 'active' | 'inactive' | 'closed_successful' | 'closed_unsuccessful' | 'closed_moved' | 'closed_unresponsive';
  presenting_needs?: string[];
  initial_assessment_date?: string;
  initial_assessment_notes?: string;
  family_strengths?: string;
  barriers?: string[];
  goals?: string[];
  baseline_snapshot?: any;
  outcomes_achieved?: string[];
  last_contact_date?: string;
  contact_frequency?: 'weekly' | 'bi_weekly' | 'monthly' | 'quarterly' | 'as_needed';
  next_scheduled_contact?: string;
  closure_reason?: 'goals_achieved' | 'moved_out_of_area' | 'no_longer_eligible' | 'client_unresponsive' | 'client_declined_services' | 'referred_to_other_agency';
  closure_notes?: string;
  follow_up_date?: string;
}

export interface UpdateFamilyCaseRequest {
  case_number?: string;
  case_type?: 'comprehensive_case_management' | 'emergency_assistance' | 'employment_services' | 'education_support' | 'housing_counseling' | 'crisis_intervention';
  open_date?: string;
  close_date?: string;
  status?: 'intake' | 'active' | 'inactive' | 'closed_successful' | 'closed_unsuccessful' | 'closed_moved' | 'closed_unresponsive';
  presenting_needs?: string[];
  initial_assessment_date?: string;
  initial_assessment_notes?: string;
  family_strengths?: string;
  barriers?: string[];
  goals?: string[];
  baseline_snapshot?: any;
  outcomes_achieved?: string[];
  last_contact_date?: string;
  contact_frequency?: 'weekly' | 'bi_weekly' | 'monthly' | 'quarterly' | 'as_needed';
  next_scheduled_contact?: string;
  closure_reason?: 'goals_achieved' | 'moved_out_of_area' | 'no_longer_eligible' | 'client_unresponsive' | 'client_declined_services' | 'referred_to_other_agency';
  closure_notes?: string;
  follow_up_date?: string;
}

export interface CreateHouseholdRequest {
  household_number?: string;
  primary_address?: string;
  mailing_address?: string;
  phone_primary?: string;
  phone_secondary?: string;
  email?: string;
  preferred_contact_method?: 'phone' | 'text' | 'email' | 'mail';
  preferred_language?: 'english' | 'spanish' | 'other';
  other_language?: string;
  household_size?: number;
  total_annual_income?: any;
  income_verified_date?: string;
  income_verification_expiry?: string;
  county?: string;
  homeless?: boolean;
  veteran_household?: boolean;
  receives_snap?: boolean;
  receives_tanf?: boolean;
  receives_ssi?: boolean;
  consent_share_information?: boolean;
  consent_date?: string;
  status?: 'active' | 'inactive' | 'archived';
}

export interface UpdateHouseholdRequest {
  household_number?: string;
  primary_address?: string;
  mailing_address?: string;
  phone_primary?: string;
  phone_secondary?: string;
  email?: string;
  preferred_contact_method?: 'phone' | 'text' | 'email' | 'mail';
  preferred_language?: 'english' | 'spanish' | 'other';
  other_language?: string;
  household_size?: number;
  total_annual_income?: any;
  income_verified_date?: string;
  income_verification_expiry?: string;
  county?: string;
  homeless?: boolean;
  veteran_household?: boolean;
  receives_snap?: boolean;
  receives_tanf?: boolean;
  receives_ssi?: boolean;
  consent_share_information?: boolean;
  consent_date?: string;
  status?: 'active' | 'inactive' | 'archived';
}

export interface CreatePersonRequest {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  suffix?: string;
  date_of_birth?: string;
  age?: number;
  ssn?: string;
  gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  race?: string[];
  ethnicity?: 'hispanic_latino' | 'not_hispanic_latino';
  relationship_to_head?: 'head_of_household' | 'spouse' | 'partner' | 'child' | 'parent' | 'grandparent' | 'grandchild' | 'sibling' | 'other_relative' | 'unrelated';
  roles?: string[];
  primary_language?: 'english' | 'spanish' | 'other';
  disabled?: boolean;
  disability_type?: string[];
  foster_child?: boolean;
  homeless?: boolean;
  veteran?: boolean;
  email?: string;
  phone?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
}

export interface UpdatePersonRequest {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  suffix?: string;
  date_of_birth?: string;
  age?: number;
  ssn?: string;
  gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  race?: string[];
  ethnicity?: 'hispanic_latino' | 'not_hispanic_latino';
  relationship_to_head?: 'head_of_household' | 'spouse' | 'partner' | 'child' | 'parent' | 'grandparent' | 'grandchild' | 'sibling' | 'other_relative' | 'unrelated';
  roles?: string[];
  primary_language?: 'english' | 'spanish' | 'other';
  disabled?: boolean;
  disability_type?: string[];
  foster_child?: boolean;
  homeless?: boolean;
  veteran?: boolean;
  email?: string;
  phone?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
}

export interface CreateProgramRequest {
  program_code?: string;
  name?: string;
  description?: string;
  program_type?: 'head_start' | 'early_head_start' | 'nc_prek' | 'daycare' | 'csbg' | 'energy_assistance' | 'weatherization' | 'senior_meals_home' | 'senior_meals_congregate' | 'adult_day_care' | 'affordable_housing' | 'volunteer_fgp' | 'volunteer_scsep';
  category?: 'early_childhood' | 'energy' | 'housing' | 'senior_services' | 'case_management' | 'volunteer';
  eligibility_summary?: string;
  applies_to?: 'household' | 'person';
  person_role_filter?: string[];
  funding_source?: 'federal_head_start' | 'nc_prek' | 'csbg' | 'liheap' | 'weatherization_doe' | 'older_americans_act' | 'cdbg' | 'senior_corps_fgp' | 'scsep' | 'private_pay' | 'other';
  application_period?: 'year_round' | 'seasonal' | 'waitlist_only';
  application_open_date?: string;
  application_close_date?: string;
  max_enrollment?: number;
  current_enrollment?: number;
  waitlist_enabled?: boolean;
  required_documents?: string[];
  income_limit_fpl_percent?: number;
  categorical_eligibility?: string[];
  is_active?: boolean;
  status?: 'active' | 'suspended' | 'discontinued';
}

export interface UpdateProgramRequest {
  program_code?: string;
  name?: string;
  description?: string;
  program_type?: 'head_start' | 'early_head_start' | 'nc_prek' | 'daycare' | 'csbg' | 'energy_assistance' | 'weatherization' | 'senior_meals_home' | 'senior_meals_congregate' | 'adult_day_care' | 'affordable_housing' | 'volunteer_fgp' | 'volunteer_scsep';
  category?: 'early_childhood' | 'energy' | 'housing' | 'senior_services' | 'case_management' | 'volunteer';
  eligibility_summary?: string;
  applies_to?: 'household' | 'person';
  person_role_filter?: string[];
  funding_source?: 'federal_head_start' | 'nc_prek' | 'csbg' | 'liheap' | 'weatherization_doe' | 'older_americans_act' | 'cdbg' | 'senior_corps_fgp' | 'scsep' | 'private_pay' | 'other';
  application_period?: 'year_round' | 'seasonal' | 'waitlist_only';
  application_open_date?: string;
  application_close_date?: string;
  max_enrollment?: number;
  current_enrollment?: number;
  waitlist_enabled?: boolean;
  required_documents?: string[];
  income_limit_fpl_percent?: number;
  categorical_eligibility?: string[];
  is_active?: boolean;
  status?: 'active' | 'suspended' | 'discontinued';
}

export interface CreateReferralRequest {
  referral_number?: string;
  referral_date?: string;
  referred_to_organization?: string;
  organization_contact_name?: string;
  organization_phone?: string;
  organization_email?: string;
  service_needed?: string;
  service_category?: 'mental_health' | 'domestic_violence' | 'substance_abuse' | 'legal_aid' | 'healthcare' | 'food_pantry' | 'clothing' | 'job_training' | 'housing' | 'utility_assistance' | 'transportation' | 'disability_services' | 'other';
  urgency?: 'routine' | 'soon' | 'urgent' | 'emergency';
  referral_method?: 'phone_call' | 'email' | 'fax' | 'warm_handoff' | 'letter' | 'online_form';
  information_shared?: string;
  consent_obtained?: boolean;
  consent_date?: string;
  status?: 'pending' | 'contacted_agency' | 'family_contacted_agency' | 'appointment_scheduled' | 'services_received' | 'declined_by_family' | 'agency_unable_to_serve' | 'no_follow_up';
  family_followed_up?: boolean;
  appointment_date?: string;
  services_received?: boolean;
  outcome?: string;
  follow_up_date?: string;
  notes?: string;
}

export interface UpdateReferralRequest {
  referral_number?: string;
  referral_date?: string;
  referred_to_organization?: string;
  organization_contact_name?: string;
  organization_phone?: string;
  organization_email?: string;
  service_needed?: string;
  service_category?: 'mental_health' | 'domestic_violence' | 'substance_abuse' | 'legal_aid' | 'healthcare' | 'food_pantry' | 'clothing' | 'job_training' | 'housing' | 'utility_assistance' | 'transportation' | 'disability_services' | 'other';
  urgency?: 'routine' | 'soon' | 'urgent' | 'emergency';
  referral_method?: 'phone_call' | 'email' | 'fax' | 'warm_handoff' | 'letter' | 'online_form';
  information_shared?: string;
  consent_obtained?: boolean;
  consent_date?: string;
  status?: 'pending' | 'contacted_agency' | 'family_contacted_agency' | 'appointment_scheduled' | 'services_received' | 'declined_by_family' | 'agency_unable_to_serve' | 'no_follow_up';
  family_followed_up?: boolean;
  appointment_date?: string;
  services_received?: boolean;
  outcome?: string;
  follow_up_date?: string;
  notes?: string;
}

export interface CreateServiceRequest {
  service_number?: string;
  service_category?: 'emergency_assistance' | 'employment_services' | 'education_services' | 'income_management' | 'housing_services' | 'health_services' | 'nutrition_services' | 'childcare_services' | 'senior_services' | 'transportation' | 'legal_services' | 'crisis_intervention' | 'other';
  service_type?: string;
  service_date?: string;
  quantity?: any;
  unit?: string;
  dollar_value?: any;
  funding_source?: 'csbg' | 'liheap_energy_assistance' | 'liheap_weatherization' | 'head_start' | 'older_americans_act' | 'cdbg' | 'other_federal' | 'state' | 'local' | 'private_donation';
  provided_by?: string;
  location?: 'office' | 'home_visit' | 'community_site' | 'phone' | 'online' | 'other';
  description?: string;
  outcome?: string;
  follow_up_needed?: boolean;
  follow_up_date?: string;
}

export interface UpdateServiceRequest {
  service_number?: string;
  service_category?: 'emergency_assistance' | 'employment_services' | 'education_services' | 'income_management' | 'housing_services' | 'health_services' | 'nutrition_services' | 'childcare_services' | 'senior_services' | 'transportation' | 'legal_services' | 'crisis_intervention' | 'other';
  service_type?: string;
  service_date?: string;
  quantity?: any;
  unit?: string;
  dollar_value?: any;
  funding_source?: 'csbg' | 'liheap_energy_assistance' | 'liheap_weatherization' | 'head_start' | 'older_americans_act' | 'cdbg' | 'other_federal' | 'state' | 'local' | 'private_donation';
  provided_by?: string;
  location?: 'office' | 'home_visit' | 'community_site' | 'phone' | 'online' | 'other';
  description?: string;
  outcome?: string;
  follow_up_needed?: boolean;
  follow_up_date?: string;
}

export interface CreateTaskRequest {
  task_number?: string;
  subject?: string;
  description?: string;
  task_type?: 'follow_up' | 'documentation' | 'recertification' | 'inspection' | 'home_visit' | 'appointment_scheduling' | 'approval_required' | 'deadline_approaching' | 'system_generated' | 'manual';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  status?: 'pending' | 'in_progress' | 'waiting' | 'completed' | 'cancelled';
  created_date?: string;
  due_date?: string;
  days_until_due?: number;
  overdue?: boolean;
  completed_date?: string;
  completed_by?: string;
  completion_notes?: string;
  waiting_reason?: string;
  escalated?: boolean;
  escalated_to?: string;
  escalation_date?: string;
}

export interface UpdateTaskRequest {
  task_number?: string;
  subject?: string;
  description?: string;
  task_type?: 'follow_up' | 'documentation' | 'recertification' | 'inspection' | 'home_visit' | 'appointment_scheduling' | 'approval_required' | 'deadline_approaching' | 'system_generated' | 'manual';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  status?: 'pending' | 'in_progress' | 'waiting' | 'completed' | 'cancelled';
  created_date?: string;
  due_date?: string;
  days_until_due?: number;
  overdue?: boolean;
  completed_date?: string;
  completed_by?: string;
  completion_notes?: string;
  waiting_reason?: string;
  escalated?: boolean;
  escalated_to?: string;
  escalation_date?: string;
}

export interface CreateVolunteerRequest {
  volunteer_number?: string;
  volunteer_type?: 'foster_grandparent_program' | 'scsep' | 'head_start_parent' | 'general_volunteer';
  application_date?: string;
  start_date?: string;
  end_date?: string;
  status?: 'applied' | 'background_check_pending' | 'training' | 'active' | 'inactive_temporary' | 'inactive_medical_leave' | 'completed' | 'withdrawn' | 'terminated';
  background_check_status?: 'not_started' | 'pending' | 'cleared' | 'concerns' | 'failed';
  background_check_date?: string;
  background_check_expiration?: string;
  skills_interests?: string[];
  availability?: any;
  placements?: string[];
  training_completed?: string[];
  required_training_complete?: boolean;
  hours_summary?: any;
  stipend_eligible?: boolean;
  stipend_amount_monthly?: any;
  hourly_wage?: any;
  recognition_awards?: string[];
  exit_reason?: 'program_completed' | 'moved_away' | 'health_reasons' | 'schedule_conflict' | 'found_employment' | 'personal_reasons' | 'deceased' | 'policy_violation';
  exit_notes?: string;
}

export interface UpdateVolunteerRequest {
  volunteer_number?: string;
  volunteer_type?: 'foster_grandparent_program' | 'scsep' | 'head_start_parent' | 'general_volunteer';
  application_date?: string;
  start_date?: string;
  end_date?: string;
  status?: 'applied' | 'background_check_pending' | 'training' | 'active' | 'inactive_temporary' | 'inactive_medical_leave' | 'completed' | 'withdrawn' | 'terminated';
  background_check_status?: 'not_started' | 'pending' | 'cleared' | 'concerns' | 'failed';
  background_check_date?: string;
  background_check_expiration?: string;
  skills_interests?: string[];
  availability?: any;
  placements?: string[];
  training_completed?: string[];
  required_training_complete?: boolean;
  hours_summary?: any;
  stipend_eligible?: boolean;
  stipend_amount_monthly?: any;
  hourly_wage?: any;
  recognition_awards?: string[];
  exit_reason?: 'program_completed' | 'moved_away' | 'health_reasons' | 'schedule_conflict' | 'found_employment' | 'personal_reasons' | 'deceased' | 'policy_violation';
  exit_notes?: string;
}

export interface CreateWeatherizationProjectRequest {
  project_number?: string;
  property_address?: string;
  property_type?: 'single_family' | 'manufactured_home' | 'multi_family' | 'apartment';
  homeowner_name?: string;
  ownership_verified?: boolean;
  year_built?: number;
  square_footage?: number;
  heating_fuel?: 'natural_gas' | 'electricity' | 'propane' | 'fuel_oil' | 'wood' | 'other';
  application_date?: string;
  audit_scheduled_date?: string;
  audit_completed_date?: string;
  auditor_name?: string;
  blower_door_pre_cfm?: any;
  blower_door_post_cfm?: any;
  estimated_energy_savings_kwh?: any;
  estimated_energy_savings_therms?: any;
  estimated_cost_savings_annual?: any;
  measures?: string[];
  total_estimated_cost?: any;
  total_actual_cost?: any;
  safety_issues?: string[];
  contractor_id?: string;
  contractor_name?: string;
  work_order_issued_date?: string;
  work_start_date?: string;
  work_completion_date?: string;
  homeowner_signed_completion?: boolean;
  qc_inspector_name?: string;
  qc_inspection_date?: string;
  qc_passed?: boolean;
  qc_issues?: string;
  qc_issues_resolved?: boolean;
  payment_status?: 'not_started' | 'invoice_received' | 'invoice_approved' | 'payment_pending' | 'paid';
  invoice_amount?: any;
  invoice_date?: string;
  payment_date?: string;
  funding_source?: 'weatherization_doe' | 'weatherization_liheap' | 'weatherization_combo';
  status?: 'applied' | 'audit_scheduled' | 'audited' | 'approved' | 'contractor_assigned' | 'work_in_progress' | 'work_completed' | 'qc_inspection_scheduled' | 'qc_passed' | 'qc_failed' | 'payment_approved' | 'closed' | 'cancelled';
  cancellation_reason?: string;
}

export interface UpdateWeatherizationProjectRequest {
  project_number?: string;
  property_address?: string;
  property_type?: 'single_family' | 'manufactured_home' | 'multi_family' | 'apartment';
  homeowner_name?: string;
  ownership_verified?: boolean;
  year_built?: number;
  square_footage?: number;
  heating_fuel?: 'natural_gas' | 'electricity' | 'propane' | 'fuel_oil' | 'wood' | 'other';
  application_date?: string;
  audit_scheduled_date?: string;
  audit_completed_date?: string;
  auditor_name?: string;
  blower_door_pre_cfm?: any;
  blower_door_post_cfm?: any;
  estimated_energy_savings_kwh?: any;
  estimated_energy_savings_therms?: any;
  estimated_cost_savings_annual?: any;
  measures?: string[];
  total_estimated_cost?: any;
  total_actual_cost?: any;
  safety_issues?: string[];
  contractor_id?: string;
  contractor_name?: string;
  work_order_issued_date?: string;
  work_start_date?: string;
  work_completion_date?: string;
  homeowner_signed_completion?: boolean;
  qc_inspector_name?: string;
  qc_inspection_date?: string;
  qc_passed?: boolean;
  qc_issues?: string;
  qc_issues_resolved?: boolean;
  payment_status?: 'not_started' | 'invoice_received' | 'invoice_approved' | 'payment_pending' | 'paid';
  invoice_amount?: any;
  invoice_date?: string;
  payment_date?: string;
  funding_source?: 'weatherization_doe' | 'weatherization_liheap' | 'weatherization_combo';
  status?: 'applied' | 'audit_scheduled' | 'audited' | 'approved' | 'contractor_assigned' | 'work_in_progress' | 'work_completed' | 'qc_inspection_scheduled' | 'qc_passed' | 'qc_failed' | 'payment_approved' | 'closed' | 'cancelled';
  cancellation_reason?: string;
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
