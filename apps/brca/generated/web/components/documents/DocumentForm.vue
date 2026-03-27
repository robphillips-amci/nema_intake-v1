<!-- Generated: components/documents/DocumentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Document' : 'Create Document' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="document_number" class="required">Document Number</label>
            <InputText
              id="document_number"
              v-model="formData.document_number"
              :class="{ 'p-invalid': errors.document_number }"
              placeholder="Enter document number"
            />
            <small v-if="errors.document_number" class="p-error">{{ errors.document_number }}</small>
          </div>

          <div class="form-field">
            <label for="document_type" class="required">Document Type</label>
            <Select
              id="document_type"
              v-model="formData.document_type"
              :options="document_typeOptions"
              :class="{ 'p-invalid': errors.document_type }"
              placeholder="Select document type"
            />
            <small v-if="errors.document_type" class="p-error">{{ errors.document_type }}</small>
          </div>

          <div class="form-field">
            <label for="document_category" class="required">Document Category</label>
            <Select
              id="document_category"
              v-model="formData.document_category"
              :options="document_categoryOptions"
              :class="{ 'p-invalid': errors.document_category }"
              placeholder="Select document category"
            />
            <small v-if="errors.document_category" class="p-error">{{ errors.document_category }}</small>
          </div>

          <div class="form-field">
            <label for="file_name" class="required">File Name</label>
            <InputText
              id="file_name"
              v-model="formData.file_name"
              :class="{ 'p-invalid': errors.file_name }"
              placeholder="Original file name"
            />
            <small v-if="errors.file_name" class="p-error">{{ errors.file_name }}</small>
          </div>

          <div class="form-field">
            <label for="file_path" class="required">File Path</label>
            <InputText
              id="file_path"
              v-model="formData.file_path"
              :class="{ 'p-invalid': errors.file_path }"
              placeholder="Secure storage location (S3, Azure Blob, etc.)"
            />
            <small v-if="errors.file_path" class="p-error">{{ errors.file_path }}</small>
          </div>

          <div class="form-field">
            <label for="file_size_bytes" class="required">File Size Bytes</label>
            <InputNumber
              id="file_size_bytes"
              v-model="formData.file_size_bytes"
              :class="{ 'p-invalid': errors.file_size_bytes }"
              placeholder="Enter file size bytes"
            />
            <small v-if="errors.file_size_bytes" class="p-error">{{ errors.file_size_bytes }}</small>
          </div>

          <div class="form-field">
            <label for="mime_type" class="required">Mime Type</label>
            <InputText
              id="mime_type"
              v-model="formData.mime_type"
              :class="{ 'p-invalid': errors.mime_type }"
              placeholder="e.g., application/pdf, image/jpeg, image/png"
            />
            <small v-if="errors.mime_type" class="p-error">{{ errors.mime_type }}</small>
          </div>

          <div class="form-field">
            <label for="uploaded_by" class="required">Uploaded By</label>
            <InputText
              id="uploaded_by"
              v-model="formData.uploaded_by"
              :class="{ 'p-invalid': errors.uploaded_by }"
              placeholder="Staff member or 'self-service' if uploaded by family"
            />
            <small v-if="errors.uploaded_by" class="p-error">{{ errors.uploaded_by }}</small>
          </div>

          <div class="form-field">
            <label for="upload_date" class="required">Upload Date</label>
            <Calendar
              id="upload_date"
              v-model="formData.upload_date"
              showTime
              :class="{ 'p-invalid': errors.upload_date }"
              placeholder="Select upload date"
            />
            <small v-if="errors.upload_date" class="p-error">{{ errors.upload_date }}</small>
          </div>

          <div class="form-field">
            <label for="upload_method" class="required">Upload Method</label>
            <Select
              id="upload_method"
              v-model="formData.upload_method"
              :options="upload_methodOptions"
              :class="{ 'p-invalid': errors.upload_method }"
              placeholder="Select upload method"
            />
            <small v-if="errors.upload_method" class="p-error">{{ errors.upload_method }}</small>
          </div>

          <div class="form-field">
            <label for="description" >Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Staff notes about this document"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="document_date" >Document Date</label>
            <Calendar
              id="document_date"
              v-model="formData.document_date"
              
              :class="{ 'p-invalid': errors.document_date }"
              placeholder="Select document date"
            />
            <small v-if="errors.document_date" class="p-error">{{ errors.document_date }}</small>
          </div>

          <div class="form-field">
            <label for="expiration_date" >Expiration Date</label>
            <Calendar
              id="expiration_date"
              v-model="formData.expiration_date"
              
              :class="{ 'p-invalid': errors.expiration_date }"
              placeholder="Select expiration date"
            />
            <small v-if="errors.expiration_date" class="p-error">{{ errors.expiration_date }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="expired"
                v-model="formData.expired"
                :binary="true"
              />
              <label for="expired">Expired</label>
            </div>
          </div>

          <div class="form-field">
            <label for="days_until_expiration" >Days Until Expiration</label>
            <InputNumber
              id="days_until_expiration"
              v-model="formData.days_until_expiration"
              :class="{ 'p-invalid': errors.days_until_expiration }"
              placeholder="Days until expiration (negative if already expired)"
            />
            <small v-if="errors.days_until_expiration" class="p-error">{{ errors.days_until_expiration }}</small>
          </div>

          <div class="form-field">
            <label for="verified_by" >Verified By</label>
            <InputText
              id="verified_by"
              v-model="formData.verified_by"
              :class="{ 'p-invalid': errors.verified_by }"
              placeholder="Staff member who verified/reviewed document"
            />
            <small v-if="errors.verified_by" class="p-error">{{ errors.verified_by }}</small>
          </div>

          <div class="form-field">
            <label for="verified_date" >Verified Date</label>
            <Calendar
              id="verified_date"
              v-model="formData.verified_date"
              
              :class="{ 'p-invalid': errors.verified_date }"
              placeholder="Select verified date"
            />
            <small v-if="errors.verified_date" class="p-error">{{ errors.verified_date }}</small>
          </div>

          <div class="form-field">
            <label for="verification_notes" >Verification Notes</label>
            <Textarea
              id="verification_notes"
              v-model="formData.verification_notes"
              rows="5"
              :class="{ 'p-invalid': errors.verification_notes }"
              placeholder="Enter verification notes"
            />
            <small v-if="errors.verification_notes" class="p-error">{{ errors.verification_notes }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="requires_signature"
                v-model="formData.requires_signature"
                :binary="true"
              />
              <label for="requires_signature">Requires Signature</label>
            </div>
          </div>

          <div class="form-field">
            <label for="signature_status" >Signature Status</label>
            <Select
              id="signature_status"
              v-model="formData.signature_status"
              :options="signature_statusOptions"
              :class="{ 'p-invalid': errors.signature_status }"
              placeholder="Select signature status"
            />
            <small v-if="errors.signature_status" class="p-error">{{ errors.signature_status }}</small>
          </div>

          <div class="form-field">
            <label for="signed_by" >Signed By</label>
            <InputText
              id="signed_by"
              v-model="formData.signed_by"
              :class="{ 'p-invalid': errors.signed_by }"
              placeholder="Person who signed (from household)"
            />
            <small v-if="errors.signed_by" class="p-error">{{ errors.signed_by }}</small>
          </div>

          <div class="form-field">
            <label for="signature_date" >Signature Date</label>
            <Calendar
              id="signature_date"
              v-model="formData.signature_date"
              showTime
              :class="{ 'p-invalid': errors.signature_date }"
              placeholder="Select signature date"
            />
            <small v-if="errors.signature_date" class="p-error">{{ errors.signature_date }}</small>
          </div>

          <div class="form-field">
            <label for="signature_ip_address" >Signature Ip Address</label>
            <InputText
              id="signature_ip_address"
              v-model="formData.signature_ip_address"
              :class="{ 'p-invalid': errors.signature_ip_address }"
              placeholder="IP address for legal proof of signature"
            />
            <small v-if="errors.signature_ip_address" class="p-error">{{ errors.signature_ip_address }}</small>
          </div>

          <div class="form-field">
            <label for="signature_method" >Signature Method</label>
            <Select
              id="signature_method"
              v-model="formData.signature_method"
              :options="signature_methodOptions"
              :class="{ 'p-invalid': errors.signature_method }"
              placeholder="Select signature method"
            />
            <small v-if="errors.signature_method" class="p-error">{{ errors.signature_method }}</small>
          </div>

          <div class="form-field">
            <label for="signature_envelope_id" >Signature Envelope Id</label>
            <InputText
              id="signature_envelope_id"
              v-model="formData.signature_envelope_id"
              :class="{ 'p-invalid': errors.signature_envelope_id }"
              placeholder="External e-signature service envelope/transaction ID"
            />
            <small v-if="errors.signature_envelope_id" class="p-error">{{ errors.signature_envelope_id }}</small>
          </div>

          <div class="form-field">
            <label for="document_version" class="required">Document Version</label>
            <InputNumber
              id="document_version"
              v-model="formData.document_version"
              :class="{ 'p-invalid': errors.document_version }"
              placeholder="Document revision number if document updated (renamed from 'version' to avoid reserved field name)"
            />
            <small v-if="errors.document_version" class="p-error">{{ errors.document_version }}</small>
          </div>

          <div class="form-field">
            <label for="replaces_document_id" >Replaces Document Id</label>
            <InputText
              id="replaces_document_id"
              v-model="formData.replaces_document_id"
              :class="{ 'p-invalid': errors.replaces_document_id }"
              placeholder="ID of previous document revision this replaces"
            />
            <small v-if="errors.replaces_document_id" class="p-error">{{ errors.replaces_document_id }}</small>
          </div>

          <div class="form-field">
            <label for="tags" >Tags</label>
            <InputText
              id="tags"
              v-model="formData.tags"
              :class="{ 'p-invalid': errors.tags }"
              placeholder="Custom tags for search and organization"
            />
            <small v-if="errors.tags" class="p-error">{{ errors.tags }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="confidential"
                v-model="formData.confidential"
                :binary="true"
              />
              <label for="confidential">Confidential</label>
            </div>
          </div>

          <div class="form-actions full-width">
            <Button
              label="Cancel"
              severity="secondary"
              text
              @click="router.back()"
              :disabled="loading"
            />
            <Button
              type="submit"
              :label="isEditMode ? 'Update' : 'Create'"
              :loading="loading"
            />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useDocuments } from '../../composables/useDocuments';
import type { CreateDocumentRequest, UpdateDocumentRequest } from '../../types/api-types';
import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select';
import Calendar from 'primevue/calendar';
import Checkbox from 'primevue/checkbox';
import Button from 'primevue/button';

const router = useRouter();
const route = useRoute();
const { create, update, fetchOne, loading } = useDocuments();

const isEditMode = computed(() => !!route.params.id);
const documentId = computed(() => route.params.id as string);

const formData = reactive<CreateDocumentRequest>({
  document_number: '',
  document_type: null,
  document_category: null,
  file_name: '',
  file_path: '',
  file_size_bytes: 0,
  mime_type: '',
  uploaded_by: '',
  upload_date: new Date(),
  upload_method: null,
  description: '',
  document_date: new Date(),
  expiration_date: new Date(),
  expired: false,
  days_until_expiration: 0,
  verified_by: '',
  verified_date: new Date(),
  verification_notes: '',
  requires_signature: false,
  signature_status: null,
  signed_by: '',
  signature_date: new Date(),
  signature_ip_address: '',
  signature_method: null,
  signature_envelope_id: '',
  document_version: 0,
  replaces_document_id: '',
  tags: null,
  confidential: false
});

const errors = reactive<Record<string, string>>({});

const document_typeOptions = ['id_drivers_license', 'id_state_id', 'birth_certificate', 'social_security_card', 'income_proof_paystub', 'income_proof_tax_return', 'income_proof_benefit_letter', 'immunization_record', 'medical_exam', 'dental_exam', 'iep', 'ifsp', 'consent_photo_video', 'consent_medical_treatment', 'consent_information_sharing', 'consent_background_check', 'application_form', 'enrollment_form', 'home_visit_report', 'inspection_report', 'weatherization_audit', 'weatherization_work_order', 'contractor_invoice', 'lease_agreement', 'income_certification_hud', 'approval_letter', 'denial_letter', 'referral_letter', 'volunteer_agreement', 'background_check_result', 'training_certificate', 'photo_before', 'photo_after', 'other'];
const document_categoryOptions = ['identification', 'income_verification', 'health_medical', 'consent_permission', 'application_enrollment', 'case_notes', 'inspection_audit', 'financial', 'legal', 'correspondence', 'photo', 'other'];
const upload_methodOptions = ['staff_upload', 'kiosk_scan', 'kiosk_photo', 'online_portal', 'email', 'scanned_paper'];
const signature_statusOptions = ['not_required', 'pending', 'signed', 'declined'];
const signature_methodOptions = ['wet_signature', 'tablet_signature', 'docusign', 'adobe_sign', 'online_portal'];

const loadDocument = async () => {
  if (isEditMode.value) {
    const document = await fetchOne(documentId.value);
    Object.assign(formData, document);
  }
};

const handleSubmit = async () => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key]);

  try {
    if (isEditMode.value) {
      // Filter out system-generated fields before updating
      // Keep version field explicitly for optimistic locking
      const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at', 'state']);
      const USER_EDITABLE_SYSTEM_FIELDS = new Set(['version']);

      const updateData: UpdateDocumentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDocumentRequest] = (formData as any)[key];
        }
      });
      await update(documentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/documents');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDocument();
});
</script>

<style scoped>
.entity-form {
  max-width: 800px;
}

.form-header {
  margin-bottom: 1.5rem;
}

.form-header h2 {
  margin: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field label {
  font-weight: 600;
  color: var(--text-color);
}

.form-field label.required::after {
  content: ' *';
  color: var(--red-500);
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-field label {
  font-weight: normal;
  margin: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--surface-border);
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>