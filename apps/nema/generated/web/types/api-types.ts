// Generated: types/api-types.ts
// TypeScript type definitions for API entities

// Base entity types
export interface Assistance {
  disaster_event_id: any;
  survivor_household_id: any;
  program_id: any;
  eligibility_determination_id?: any;
  assistance_number: string;
  external_reference?: string;
  status: 'referred' | 'applied' | 'approved' | 'pending' | 'denied' | 'partially_received' | 'fully_received' | 'returned';
  assistance_type: 'housing_repair' | 'housing_replacement' | 'rental_assistance' | 'personal_property' | 'transportation' | 'medical_dental' | 'funeral' | 'childcare' | 'other_needs' | 'loan' | 'grant' | 'services';
  amount_approved?: any;
  amount_received?: any;
  approval_date?: string;
  received_date?: string;
  denial_reason?: string;
  dob_category: 'fema_ihp' | 'insurance' | 'sba' | 'other_federal' | 'state' | 'nonprofit' | 'exempt';
  dob_purpose: 'housing' | 'personal_property' | 'other_needs';
  is_loan: boolean;
  loan_terms?: any;
  notes?: string;
  source: 'self_reported' | 'system_generated' | 'staff_entered' | 'api_import';
  verified?: boolean;
  verified_by?: string;
  verified_date?: string;
}

export interface DisasterEvent {
  disaster_number: string;
  disaster_name: string;
  disaster_type: 'hurricane' | 'flood' | 'tornado' | 'wildfire' | 'earthquake' | 'winter_storm' | 'severe_storm' | 'mudslide' | 'other';
  state_abbr: string;
  declared_counties: string[];
  declaration_date: string;
  incident_period_start: string;
  incident_period_end?: string;
  intake_open_date: string;
  intake_close_date?: string;
  fema_ia_available: boolean;
  sba_loans_available: boolean;
  welcome_message?: string;
  contact_phone?: string;
  drc_locations?: any;
  is_active: boolean;
  state: 'intake_open' | 'intake_closed' | 'assistance_active' | 'closed';
}

export interface DisasterProgram {
  disaster_event_id: any;
  program_id: any;
  is_active: boolean;
  custom_eligibility_rules?: any;
  funding_available?: any;
  funding_used?: any;
  max_applications?: number;
  current_applications?: number;
  priority_order: number;
  custom_instructions?: string;
  application_deadline?: string;
}

export interface EligibilityDetermination {
  disaster_event_id: any;
  survivor_household_id: any;
  survivor_id?: any;
  program_id: any;
  intake_application_id?: any;
  determination_number: string;
  status: 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'needs_info' | 'pending_review';
  determination_method: 'automated' | 'manual_override' | 'staff_review';
  categorical_basis?: string;
  income_as_fpl_percent?: any;
  rule_results?: any;
  eligibility_reasons?: string[];
  estimated_benefit_amount?: any;
  dob_offset_amount?: any;
  net_benefit_amount?: any;
  determined_at: string;
  determined_by?: string;
  override_reason?: string;
  expiration_date?: string;
  next_steps?: string;
}

export interface EligibilityRule {
  program_id: any;
  rule_code: string;
  name: string;
  description?: string;
  applies_to: 'household' | 'individual' | 'disaster';
  field_path: string;
  operator: string;
  value?: string;
  value_min?: string;
  value_max?: string;
  values?: string[];
  rule_logic: string;
  priority_order: number;
  failure_message: string;
  success_message: string;
  is_active: boolean;
}

export interface IntakeApplication {
  disaster_event_id: any;
  survivor_household_id?: any;
  application_number: string;
  verification_code: string;
  phone_number: string;
  current_section: 'contact' | 'household' | 'members' | 'income' | 'damage' | 'insurance' | 'previous_assistance' | 'review';
  current_step: number;
  completed_sections?: string[];
  answers?: any;
  started_at: string;
  last_saved_at?: string;
  submitted_at?: string;
  submission_ip?: string;
  device_type?: 'mobile' | 'tablet' | 'desktop';
  language_used: 'english' | 'spanish';
  assisted_by?: string;
  status: 'in_progress' | 'submitted' | 'processing' | 'completed' | 'abandoned';
  state: 'in_progress' | 'submitted' | 'processing' | 'completed' | 'abandoned';
}

export interface Program {
  program_code: string;
  name: string;
  description: string;
  program_type: 'fema_ihp_housing' | 'fema_ihp_ona' | 'sba_disaster_loan' | 'red_cross' | 'state_grant' | 'county_grant' | 'nonprofit' | 'utility_assistance' | 'crisis_counseling' | 'legal_services' | 'case_management';
  category: 'housing' | 'personal_property' | 'financial' | 'health' | 'employment' | 'services';
  administering_agency: string;
  is_federal: boolean;
  requires_fema_registration?: boolean;
  external_application_url?: string;
  external_application_instructions?: string;
  can_apply_internally: boolean;
  eligibility_summary: string;
  applies_to: 'household' | 'individual';
  assistance_type: 'cash_grant' | 'loan' | 'services' | 'temporary_housing' | 'home_repair' | 'personal_property_replacement';
  max_benefit_amount?: any;
  requires_citizenship: boolean;
  income_limit_fpl_percent?: number;
  dob_category: 'fema_ihp' | 'insurance' | 'sba' | 'other_federal' | 'state' | 'nonprofit' | 'exempt';
  priority_order: number;
  is_active: boolean;
  status: 'active' | 'suspended' | 'discontinued';
  state: 'active' | 'suspended' | 'discontinued';
}

export interface SurvivorHousehold {
  disaster_event_id: any;
  household_number: string;
  head_survivor_id?: any;
  household_size: number;
  damaged_address: string;
  damaged_address_county: string;
  damaged_address_state: string;
  damaged_address_zip: string;
  current_address?: string;
  is_displaced: boolean;
  owns_or_rents: 'own' | 'rent' | 'living_with_others' | 'homeless_before_disaster';
  damage_level: 'none' | 'minor' | 'major' | 'destroyed' | 'inaccessible';
  home_habitable: boolean;
  water_damage_height?: 'none' | 'under_18_inches' | 'over_18_inches' | 'unknown';
  pre_disaster_annual_income: any;
  current_annual_income?: any;
  income_verified?: boolean;
  receives_snap?: boolean;
  receives_tanf?: boolean;
  receives_ssi?: boolean;
  has_homeowners_insurance: boolean;
  has_flood_insurance: boolean;
  has_renters_insurance?: boolean;
  insurance_claim_filed?: boolean;
  insurance_settlement_amount?: any;
  insurance_claim_status?: 'not_filed' | 'filed_pending' | 'partial_payment' | 'fully_paid' | 'denied';
  personal_property_damaged?: boolean;
  vehicle_damaged?: boolean;
  has_disaster_related_death?: boolean;
  needs_temporary_housing?: boolean;
  needs_home_repair?: boolean;
  has_medical_needs?: boolean;
  has_childcare_needs?: boolean;
  employment_impacted?: boolean;
  consent_share_information: boolean;
  consent_date?: string;
  status: 'draft' | 'submitted' | 'in_review' | 'determined' | 'closed';
  state: 'draft' | 'submitted' | 'in_review' | 'determined' | 'closed';
}

export interface Survivor {
  disaster_event_id: any;
  survivor_household_id?: any;
  first_name: string;
  middle_name?: string;
  last_name: string;
  date_of_birth: string;
  ssn_last4?: string;
  has_full_ssn?: boolean;
  citizenship_status?: 'us_citizen' | 'permanent_resident' | 'qualified_alien' | 'other' | 'decline_to_answer';
  phone_primary: string;
  phone_secondary?: string;
  email?: string;
  preferred_contact: 'phone' | 'text' | 'email';
  preferred_language: 'english' | 'spanish' | 'other';
  other_language?: string;
  is_head_of_household: boolean;
  relationship_to_head?: 'self' | 'spouse' | 'child' | 'parent' | 'grandparent' | 'sibling' | 'other';
  has_disability?: boolean;
  requires_accessibility?: boolean;
  is_veteran?: boolean;
  is_active_military?: boolean;
}

// Request types
export interface CreateAssistanceRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  program_id?: any;
  eligibility_determination_id?: any;
  assistance_number?: string;
  external_reference?: string;
  status?: 'referred' | 'applied' | 'approved' | 'pending' | 'denied' | 'partially_received' | 'fully_received' | 'returned';
  assistance_type?: 'housing_repair' | 'housing_replacement' | 'rental_assistance' | 'personal_property' | 'transportation' | 'medical_dental' | 'funeral' | 'childcare' | 'other_needs' | 'loan' | 'grant' | 'services';
  amount_approved?: any;
  amount_received?: any;
  approval_date?: string;
  received_date?: string;
  denial_reason?: string;
  dob_category?: 'fema_ihp' | 'insurance' | 'sba' | 'other_federal' | 'state' | 'nonprofit' | 'exempt';
  dob_purpose?: 'housing' | 'personal_property' | 'other_needs';
  is_loan?: boolean;
  loan_terms?: any;
  notes?: string;
  source?: 'self_reported' | 'system_generated' | 'staff_entered' | 'api_import';
  verified?: boolean;
  verified_by?: string;
  verified_date?: string;
}

export interface UpdateAssistanceRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  program_id?: any;
  eligibility_determination_id?: any;
  assistance_number?: string;
  external_reference?: string;
  status?: 'referred' | 'applied' | 'approved' | 'pending' | 'denied' | 'partially_received' | 'fully_received' | 'returned';
  assistance_type?: 'housing_repair' | 'housing_replacement' | 'rental_assistance' | 'personal_property' | 'transportation' | 'medical_dental' | 'funeral' | 'childcare' | 'other_needs' | 'loan' | 'grant' | 'services';
  amount_approved?: any;
  amount_received?: any;
  approval_date?: string;
  received_date?: string;
  denial_reason?: string;
  dob_category?: 'fema_ihp' | 'insurance' | 'sba' | 'other_federal' | 'state' | 'nonprofit' | 'exempt';
  dob_purpose?: 'housing' | 'personal_property' | 'other_needs';
  is_loan?: boolean;
  loan_terms?: any;
  notes?: string;
  source?: 'self_reported' | 'system_generated' | 'staff_entered' | 'api_import';
  verified?: boolean;
  verified_by?: string;
  verified_date?: string;
}

export interface CreateDisasterEventRequest {
  disaster_number?: string;
  disaster_name?: string;
  disaster_type?: 'hurricane' | 'flood' | 'tornado' | 'wildfire' | 'earthquake' | 'winter_storm' | 'severe_storm' | 'mudslide' | 'other';
  state_abbr?: string;
  declared_counties?: string[];
  declaration_date?: string;
  incident_period_start?: string;
  incident_period_end?: string;
  intake_open_date?: string;
  intake_close_date?: string;
  fema_ia_available?: boolean;
  sba_loans_available?: boolean;
  welcome_message?: string;
  contact_phone?: string;
  drc_locations?: any;
  is_active?: boolean;
}

export interface UpdateDisasterEventRequest {
  disaster_number?: string;
  disaster_name?: string;
  disaster_type?: 'hurricane' | 'flood' | 'tornado' | 'wildfire' | 'earthquake' | 'winter_storm' | 'severe_storm' | 'mudslide' | 'other';
  state_abbr?: string;
  declared_counties?: string[];
  declaration_date?: string;
  incident_period_start?: string;
  incident_period_end?: string;
  intake_open_date?: string;
  intake_close_date?: string;
  fema_ia_available?: boolean;
  sba_loans_available?: boolean;
  welcome_message?: string;
  contact_phone?: string;
  drc_locations?: any;
  is_active?: boolean;
}

export interface CreateDisasterProgramRequest {
  disaster_event_id?: any;
  program_id?: any;
  is_active?: boolean;
  custom_eligibility_rules?: any;
  funding_available?: any;
  funding_used?: any;
  max_applications?: number;
  current_applications?: number;
  priority_order?: number;
  custom_instructions?: string;
  application_deadline?: string;
}

export interface UpdateDisasterProgramRequest {
  disaster_event_id?: any;
  program_id?: any;
  is_active?: boolean;
  custom_eligibility_rules?: any;
  funding_available?: any;
  funding_used?: any;
  max_applications?: number;
  current_applications?: number;
  priority_order?: number;
  custom_instructions?: string;
  application_deadline?: string;
}

export interface CreateEligibilityDeterminationRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  survivor_id?: any;
  program_id?: any;
  intake_application_id?: any;
  determination_number?: string;
  status?: 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'needs_info' | 'pending_review';
  determination_method?: 'automated' | 'manual_override' | 'staff_review';
  categorical_basis?: string;
  income_as_fpl_percent?: any;
  rule_results?: any;
  eligibility_reasons?: string[];
  estimated_benefit_amount?: any;
  dob_offset_amount?: any;
  net_benefit_amount?: any;
  determined_at?: string;
  determined_by?: string;
  override_reason?: string;
  expiration_date?: string;
  next_steps?: string;
}

export interface UpdateEligibilityDeterminationRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  survivor_id?: any;
  program_id?: any;
  intake_application_id?: any;
  determination_number?: string;
  status?: 'eligible' | 'not_eligible' | 'conditionally_eligible' | 'needs_info' | 'pending_review';
  determination_method?: 'automated' | 'manual_override' | 'staff_review';
  categorical_basis?: string;
  income_as_fpl_percent?: any;
  rule_results?: any;
  eligibility_reasons?: string[];
  estimated_benefit_amount?: any;
  dob_offset_amount?: any;
  net_benefit_amount?: any;
  determined_at?: string;
  determined_by?: string;
  override_reason?: string;
  expiration_date?: string;
  next_steps?: string;
}

export interface CreateEligibilityRuleRequest {
  program_id?: any;
  rule_code?: string;
  name?: string;
  description?: string;
  applies_to?: 'household' | 'individual' | 'disaster';
  field_path?: string;
  operator?: string;
  value?: string;
  value_min?: string;
  value_max?: string;
  values?: string[];
  rule_logic?: string;
  priority_order?: number;
  failure_message?: string;
  success_message?: string;
  is_active?: boolean;
}

export interface UpdateEligibilityRuleRequest {
  program_id?: any;
  rule_code?: string;
  name?: string;
  description?: string;
  applies_to?: 'household' | 'individual' | 'disaster';
  field_path?: string;
  operator?: string;
  value?: string;
  value_min?: string;
  value_max?: string;
  values?: string[];
  rule_logic?: string;
  priority_order?: number;
  failure_message?: string;
  success_message?: string;
  is_active?: boolean;
}

export interface CreateIntakeApplicationRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  application_number?: string;
  verification_code?: string;
  phone_number?: string;
  current_section?: 'contact' | 'household' | 'members' | 'income' | 'damage' | 'insurance' | 'previous_assistance' | 'review';
  current_step?: number;
  completed_sections?: string[];
  answers?: any;
  started_at?: string;
  last_saved_at?: string;
  submitted_at?: string;
  submission_ip?: string;
  device_type?: 'mobile' | 'tablet' | 'desktop';
  language_used?: 'english' | 'spanish';
  assisted_by?: string;
  status?: 'in_progress' | 'submitted' | 'processing' | 'completed' | 'abandoned';
}

export interface UpdateIntakeApplicationRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  application_number?: string;
  verification_code?: string;
  phone_number?: string;
  current_section?: 'contact' | 'household' | 'members' | 'income' | 'damage' | 'insurance' | 'previous_assistance' | 'review';
  current_step?: number;
  completed_sections?: string[];
  answers?: any;
  started_at?: string;
  last_saved_at?: string;
  submitted_at?: string;
  submission_ip?: string;
  device_type?: 'mobile' | 'tablet' | 'desktop';
  language_used?: 'english' | 'spanish';
  assisted_by?: string;
  status?: 'in_progress' | 'submitted' | 'processing' | 'completed' | 'abandoned';
}

export interface CreateProgramRequest {
  program_code?: string;
  name?: string;
  description?: string;
  program_type?: 'fema_ihp_housing' | 'fema_ihp_ona' | 'sba_disaster_loan' | 'red_cross' | 'state_grant' | 'county_grant' | 'nonprofit' | 'utility_assistance' | 'crisis_counseling' | 'legal_services' | 'case_management';
  category?: 'housing' | 'personal_property' | 'financial' | 'health' | 'employment' | 'services';
  administering_agency?: string;
  is_federal?: boolean;
  requires_fema_registration?: boolean;
  external_application_url?: string;
  external_application_instructions?: string;
  can_apply_internally?: boolean;
  eligibility_summary?: string;
  applies_to?: 'household' | 'individual';
  assistance_type?: 'cash_grant' | 'loan' | 'services' | 'temporary_housing' | 'home_repair' | 'personal_property_replacement';
  max_benefit_amount?: any;
  requires_citizenship?: boolean;
  income_limit_fpl_percent?: number;
  dob_category?: 'fema_ihp' | 'insurance' | 'sba' | 'other_federal' | 'state' | 'nonprofit' | 'exempt';
  priority_order?: number;
  is_active?: boolean;
  status?: 'active' | 'suspended' | 'discontinued';
}

export interface UpdateProgramRequest {
  program_code?: string;
  name?: string;
  description?: string;
  program_type?: 'fema_ihp_housing' | 'fema_ihp_ona' | 'sba_disaster_loan' | 'red_cross' | 'state_grant' | 'county_grant' | 'nonprofit' | 'utility_assistance' | 'crisis_counseling' | 'legal_services' | 'case_management';
  category?: 'housing' | 'personal_property' | 'financial' | 'health' | 'employment' | 'services';
  administering_agency?: string;
  is_federal?: boolean;
  requires_fema_registration?: boolean;
  external_application_url?: string;
  external_application_instructions?: string;
  can_apply_internally?: boolean;
  eligibility_summary?: string;
  applies_to?: 'household' | 'individual';
  assistance_type?: 'cash_grant' | 'loan' | 'services' | 'temporary_housing' | 'home_repair' | 'personal_property_replacement';
  max_benefit_amount?: any;
  requires_citizenship?: boolean;
  income_limit_fpl_percent?: number;
  dob_category?: 'fema_ihp' | 'insurance' | 'sba' | 'other_federal' | 'state' | 'nonprofit' | 'exempt';
  priority_order?: number;
  is_active?: boolean;
  status?: 'active' | 'suspended' | 'discontinued';
}

export interface CreateSurvivorHouseholdRequest {
  disaster_event_id?: any;
  household_number?: string;
  head_survivor_id?: any;
  household_size?: number;
  damaged_address?: string;
  damaged_address_county?: string;
  damaged_address_state?: string;
  damaged_address_zip?: string;
  current_address?: string;
  is_displaced?: boolean;
  owns_or_rents?: 'own' | 'rent' | 'living_with_others' | 'homeless_before_disaster';
  damage_level?: 'none' | 'minor' | 'major' | 'destroyed' | 'inaccessible';
  home_habitable?: boolean;
  water_damage_height?: 'none' | 'under_18_inches' | 'over_18_inches' | 'unknown';
  pre_disaster_annual_income?: any;
  current_annual_income?: any;
  income_verified?: boolean;
  receives_snap?: boolean;
  receives_tanf?: boolean;
  receives_ssi?: boolean;
  has_homeowners_insurance?: boolean;
  has_flood_insurance?: boolean;
  has_renters_insurance?: boolean;
  insurance_claim_filed?: boolean;
  insurance_settlement_amount?: any;
  insurance_claim_status?: 'not_filed' | 'filed_pending' | 'partial_payment' | 'fully_paid' | 'denied';
  personal_property_damaged?: boolean;
  vehicle_damaged?: boolean;
  has_disaster_related_death?: boolean;
  needs_temporary_housing?: boolean;
  needs_home_repair?: boolean;
  has_medical_needs?: boolean;
  has_childcare_needs?: boolean;
  employment_impacted?: boolean;
  consent_share_information?: boolean;
  consent_date?: string;
  status?: 'draft' | 'submitted' | 'in_review' | 'determined' | 'closed';
}

export interface UpdateSurvivorHouseholdRequest {
  disaster_event_id?: any;
  household_number?: string;
  head_survivor_id?: any;
  household_size?: number;
  damaged_address?: string;
  damaged_address_county?: string;
  damaged_address_state?: string;
  damaged_address_zip?: string;
  current_address?: string;
  is_displaced?: boolean;
  owns_or_rents?: 'own' | 'rent' | 'living_with_others' | 'homeless_before_disaster';
  damage_level?: 'none' | 'minor' | 'major' | 'destroyed' | 'inaccessible';
  home_habitable?: boolean;
  water_damage_height?: 'none' | 'under_18_inches' | 'over_18_inches' | 'unknown';
  pre_disaster_annual_income?: any;
  current_annual_income?: any;
  income_verified?: boolean;
  receives_snap?: boolean;
  receives_tanf?: boolean;
  receives_ssi?: boolean;
  has_homeowners_insurance?: boolean;
  has_flood_insurance?: boolean;
  has_renters_insurance?: boolean;
  insurance_claim_filed?: boolean;
  insurance_settlement_amount?: any;
  insurance_claim_status?: 'not_filed' | 'filed_pending' | 'partial_payment' | 'fully_paid' | 'denied';
  personal_property_damaged?: boolean;
  vehicle_damaged?: boolean;
  has_disaster_related_death?: boolean;
  needs_temporary_housing?: boolean;
  needs_home_repair?: boolean;
  has_medical_needs?: boolean;
  has_childcare_needs?: boolean;
  employment_impacted?: boolean;
  consent_share_information?: boolean;
  consent_date?: string;
  status?: 'draft' | 'submitted' | 'in_review' | 'determined' | 'closed';
}

export interface CreateSurvivorRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  ssn_last4?: string;
  has_full_ssn?: boolean;
  citizenship_status?: 'us_citizen' | 'permanent_resident' | 'qualified_alien' | 'other' | 'decline_to_answer';
  phone_primary?: string;
  phone_secondary?: string;
  email?: string;
  preferred_contact?: 'phone' | 'text' | 'email';
  preferred_language?: 'english' | 'spanish' | 'other';
  other_language?: string;
  is_head_of_household?: boolean;
  relationship_to_head?: 'self' | 'spouse' | 'child' | 'parent' | 'grandparent' | 'sibling' | 'other';
  has_disability?: boolean;
  requires_accessibility?: boolean;
  is_veteran?: boolean;
  is_active_military?: boolean;
}

export interface UpdateSurvivorRequest {
  disaster_event_id?: any;
  survivor_household_id?: any;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  ssn_last4?: string;
  has_full_ssn?: boolean;
  citizenship_status?: 'us_citizen' | 'permanent_resident' | 'qualified_alien' | 'other' | 'decline_to_answer';
  phone_primary?: string;
  phone_secondary?: string;
  email?: string;
  preferred_contact?: 'phone' | 'text' | 'email';
  preferred_language?: 'english' | 'spanish' | 'other';
  other_language?: string;
  is_head_of_household?: boolean;
  relationship_to_head?: 'self' | 'spouse' | 'child' | 'parent' | 'grandparent' | 'sibling' | 'other';
  has_disability?: boolean;
  requires_accessibility?: boolean;
  is_veteran?: boolean;
  is_active_military?: boolean;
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
