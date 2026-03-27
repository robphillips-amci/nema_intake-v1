
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS documents CASCADE;

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
document_number VARCHAR(255) NOT NULL,
document_type VARCHAR(50) CHECK (document_type IN ('id_drivers_license', 'id_state_id', 'birth_certificate', 'social_security_card', 'income_proof_paystub', 'income_proof_tax_return', 'income_proof_benefit_letter', 'immunization_record', 'medical_exam', 'dental_exam', 'iep', 'ifsp', 'consent_photo_video', 'consent_medical_treatment', 'consent_information_sharing', 'consent_background_check', 'application_form', 'enrollment_form', 'home_visit_report', 'inspection_report', 'weatherization_audit', 'weatherization_work_order', 'contractor_invoice', 'lease_agreement', 'income_certification_hud', 'approval_letter', 'denial_letter', 'referral_letter', 'volunteer_agreement', 'background_check_result', 'training_certificate', 'photo_before', 'photo_after', 'other')) NOT NULL,
document_category VARCHAR(50) CHECK (document_category IN ('identification', 'income_verification', 'health_medical', 'consent_permission', 'application_enrollment', 'case_notes', 'inspection_audit', 'financial', 'legal', 'correspondence', 'photo', 'other')) NOT NULL,
file_name VARCHAR(255) NOT NULL,
file_path VARCHAR(255) NOT NULL,
file_size_bytes INTEGER NOT NULL,
mime_type VARCHAR(255) NOT NULL,
uploaded_by VARCHAR(255) NOT NULL,
upload_date TIMESTAMP NOT NULL,
upload_method VARCHAR(50) CHECK (upload_method IN ('staff_upload', 'kiosk_scan', 'kiosk_photo', 'online_portal', 'email', 'scanned_paper')) NOT NULL,
description TEXT,
document_date DATE,
expiration_date DATE,
expired BOOLEAN,
days_until_expiration INTEGER,
verified_by VARCHAR(255),
verified_date DATE,
verification_notes TEXT,
requires_signature BOOLEAN NOT NULL,
signature_status VARCHAR(50) CHECK (signature_status IN ('not_required', 'pending', 'signed', 'declined')),
signed_by VARCHAR(255),
signature_date TIMESTAMP,
signature_ip_address VARCHAR(255),
signature_method VARCHAR(50) CHECK (signature_method IN ('wet_signature', 'tablet_signature', 'docusign', 'adobe_sign', 'online_portal')),
signature_envelope_id VARCHAR(255),
document_version INTEGER NOT NULL,
replaces_document_id VARCHAR(255),
tags TEXT[],
confidential BOOLEAN NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_documents_deleted ON documents(deleted_at) WHERE deleted_at IS NULL;
