<!-- Generated: components/assistances/AssistanceForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Assistance' : 'Create Assistance' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="disaster_event_id" class="required">Disaster Event Id</label>
            <InputText
              id="disaster_event_id"
              v-model="formData.disaster_event_id"
              :class="{ 'p-invalid': errors.disaster_event_id }"
              placeholder="Enter disaster event id"
            />
            <small v-if="errors.disaster_event_id" class="p-error">{{ errors.disaster_event_id }}</small>
          </div>

          <div class="form-field">
            <label for="survivor_household_id" class="required">Survivor Household Id</label>
            <InputText
              id="survivor_household_id"
              v-model="formData.survivor_household_id"
              :class="{ 'p-invalid': errors.survivor_household_id }"
              placeholder="Enter survivor household id"
            />
            <small v-if="errors.survivor_household_id" class="p-error">{{ errors.survivor_household_id }}</small>
          </div>

          <div class="form-field">
            <label for="program_id" class="required">Program Id</label>
            <InputText
              id="program_id"
              v-model="formData.program_id"
              :class="{ 'p-invalid': errors.program_id }"
              placeholder="Enter program id"
            />
            <small v-if="errors.program_id" class="p-error">{{ errors.program_id }}</small>
          </div>

          <div class="form-field">
            <label for="eligibility_determination_id" >Eligibility Determination Id</label>
            <InputText
              id="eligibility_determination_id"
              v-model="formData.eligibility_determination_id"
              :class="{ 'p-invalid': errors.eligibility_determination_id }"
              placeholder="The determination that led to this assistance"
            />
            <small v-if="errors.eligibility_determination_id" class="p-error">{{ errors.eligibility_determination_id }}</small>
          </div>

          <div class="form-field">
            <label for="assistance_number" class="required">Assistance Number</label>
            <InputText
              id="assistance_number"
              v-model="formData.assistance_number"
              :class="{ 'p-invalid': errors.assistance_number }"
              placeholder="Enter assistance number"
            />
            <small v-if="errors.assistance_number" class="p-error">{{ errors.assistance_number }}</small>
          </div>

          <div class="form-field">
            <label for="external_reference" >External Reference</label>
            <InputText
              id="external_reference"
              v-model="formData.external_reference"
              :class="{ 'p-invalid': errors.external_reference }"
              placeholder="External reference number (FEMA application #, SBA loan #)"
            />
            <small v-if="errors.external_reference" class="p-error">{{ errors.external_reference }}</small>
          </div>

          <div class="form-field">
            <label for="status" class="required">Status</label>
            <Select
              id="status"
              v-model="formData.status"
              :options="statusOptions"
              :class="{ 'p-invalid': errors.status }"
              placeholder="Select status"
            />
            <small v-if="errors.status" class="p-error">{{ errors.status }}</small>
          </div>

          <div class="form-field">
            <label for="assistance_type" class="required">Assistance Type</label>
            <Select
              id="assistance_type"
              v-model="formData.assistance_type"
              :options="assistance_typeOptions"
              :class="{ 'p-invalid': errors.assistance_type }"
              placeholder="Select assistance type"
            />
            <small v-if="errors.assistance_type" class="p-error">{{ errors.assistance_type }}</small>
          </div>

          <div class="form-field">
            <label for="amount_approved" >Amount Approved</label>
            <InputText
              id="amount_approved"
              v-model="formData.amount_approved"
              :class="{ 'p-invalid': errors.amount_approved }"
              placeholder="Approved amount"
            />
            <small v-if="errors.amount_approved" class="p-error">{{ errors.amount_approved }}</small>
          </div>

          <div class="form-field">
            <label for="amount_received" >Amount Received</label>
            <InputText
              id="amount_received"
              v-model="formData.amount_received"
              :class="{ 'p-invalid': errors.amount_received }"
              placeholder="Amount actually received"
            />
            <small v-if="errors.amount_received" class="p-error">{{ errors.amount_received }}</small>
          </div>

          <div class="form-field">
            <label for="approval_date" >Approval Date</label>
            <Calendar
              id="approval_date"
              v-model="formData.approval_date"
              
              :class="{ 'p-invalid': errors.approval_date }"
              placeholder="Select approval date"
            />
            <small v-if="errors.approval_date" class="p-error">{{ errors.approval_date }}</small>
          </div>

          <div class="form-field">
            <label for="received_date" >Received Date</label>
            <Calendar
              id="received_date"
              v-model="formData.received_date"
              
              :class="{ 'p-invalid': errors.received_date }"
              placeholder="Select received date"
            />
            <small v-if="errors.received_date" class="p-error">{{ errors.received_date }}</small>
          </div>

          <div class="form-field">
            <label for="denial_reason" >Denial Reason</label>
            <Textarea
              id="denial_reason"
              v-model="formData.denial_reason"
              rows="5"
              :class="{ 'p-invalid': errors.denial_reason }"
              placeholder="Enter denial reason"
            />
            <small v-if="errors.denial_reason" class="p-error">{{ errors.denial_reason }}</small>
          </div>

          <div class="form-field">
            <label for="dob_category" class="required">Dob Category</label>
            <Select
              id="dob_category"
              v-model="formData.dob_category"
              :options="dob_categoryOptions"
              :class="{ 'p-invalid': errors.dob_category }"
              placeholder="Select dob category"
            />
            <small v-if="errors.dob_category" class="p-error">{{ errors.dob_category }}</small>
          </div>

          <div class="form-field">
            <label for="dob_purpose" class="required">Dob Purpose</label>
            <Select
              id="dob_purpose"
              v-model="formData.dob_purpose"
              :options="dob_purposeOptions"
              :class="{ 'p-invalid': errors.dob_purpose }"
              placeholder="Select dob purpose"
            />
            <small v-if="errors.dob_purpose" class="p-error">{{ errors.dob_purpose }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_loan"
                v-model="formData.is_loan"
                :binary="true"
              />
              <label for="is_loan">Is Loan</label>
            </div>
          </div>

          <div class="form-field">
            <label for="loan_terms" >Loan Terms</label>
            <InputText
              id="loan_terms"
              v-model="formData.loan_terms"
              :class="{ 'p-invalid': errors.loan_terms }"
              placeholder="Loan details if is_loan=true (interest rate, term, etc.)"
            />
            <small v-if="errors.loan_terms" class="p-error">{{ errors.loan_terms }}</small>
          </div>

          <div class="form-field">
            <label for="notes" >Notes</label>
            <Textarea
              id="notes"
              v-model="formData.notes"
              rows="5"
              :class="{ 'p-invalid': errors.notes }"
              placeholder="Enter notes"
            />
            <small v-if="errors.notes" class="p-error">{{ errors.notes }}</small>
          </div>

          <div class="form-field">
            <label for="source" class="required">Source</label>
            <Select
              id="source"
              v-model="formData.source"
              :options="sourceOptions"
              :class="{ 'p-invalid': errors.source }"
              placeholder="Select source"
            />
            <small v-if="errors.source" class="p-error">{{ errors.source }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="verified"
                v-model="formData.verified"
                :binary="true"
              />
              <label for="verified">Verified</label>
            </div>
          </div>

          <div class="form-field">
            <label for="verified_by" >Verified By</label>
            <InputText
              id="verified_by"
              v-model="formData.verified_by"
              :class="{ 'p-invalid': errors.verified_by }"
              placeholder="Enter verified by"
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
import { useAssistances } from '../../composables/useAssistances';
import type { CreateAssistanceRequest, UpdateAssistanceRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useAssistances();

const isEditMode = computed(() => !!route.params.id);
const assistanceId = computed(() => route.params.id as string);

const formData = reactive<CreateAssistanceRequest>({
  disaster_event_id: null,
  survivor_household_id: null,
  program_id: null,
  eligibility_determination_id: null,
  assistance_number: '',
  external_reference: '',
  status: null,
  assistance_type: null,
  amount_approved: null,
  amount_received: null,
  approval_date: new Date(),
  received_date: new Date(),
  denial_reason: '',
  dob_category: null,
  dob_purpose: null,
  is_loan: false,
  loan_terms: null,
  notes: '',
  source: null,
  verified: false,
  verified_by: '',
  verified_date: new Date()
});

const errors = reactive<Record<string, string>>({});

const statusOptions = ['referred', 'applied', 'approved', 'pending', 'denied', 'partially_received', 'fully_received', 'returned'];
const assistance_typeOptions = ['housing_repair', 'housing_replacement', 'rental_assistance', 'personal_property', 'transportation', 'medical_dental', 'funeral', 'childcare', 'other_needs', 'loan', 'grant', 'services'];
const dob_categoryOptions = ['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt'];
const dob_purposeOptions = ['housing', 'personal_property', 'other_needs'];
const sourceOptions = ['self_reported', 'system_generated', 'staff_entered', 'api_import'];

const loadAssistance = async () => {
  if (isEditMode.value) {
    const assistance = await fetchOne(assistanceId.value);
    Object.assign(formData, assistance);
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

      const updateData: UpdateAssistanceRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateAssistanceRequest] = (formData as any)[key];
        }
      });
      await update(assistanceId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/assistances');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadAssistance();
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