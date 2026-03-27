<!-- Generated: components/applications/ApplicationForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Application' : 'Create Application' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="application_number" class="required">Application Number</label>
            <InputText
              id="application_number"
              v-model="formData.application_number"
              :class="{ 'p-invalid': errors.application_number }"
              placeholder="Unique application identifier"
            />
            <small v-if="errors.application_number" class="p-error">{{ errors.application_number }}</small>
          </div>

          <div class="form-field">
            <label for="application_date" class="required">Application Date</label>
            <Calendar
              id="application_date"
              v-model="formData.application_date"
              
              :class="{ 'p-invalid': errors.application_date }"
              placeholder="Select application date"
            />
            <small v-if="errors.application_date" class="p-error">{{ errors.application_date }}</small>
          </div>

          <div class="form-field">
            <label for="application_method" class="required">Application Method</label>
            <Select
              id="application_method"
              v-model="formData.application_method"
              :options="application_methodOptions"
              :class="{ 'p-invalid': errors.application_method }"
              placeholder="Select application method"
            />
            <small v-if="errors.application_method" class="p-error">{{ errors.application_method }}</small>
          </div>

          <div class="form-field">
            <label for="programs_requested" class="required">Programs Requested</label>
            <InputText
              id="programs_requested"
              v-model="formData.programs_requested"
              :class="{ 'p-invalid': errors.programs_requested }"
              placeholder="Programs the household is applying for"
            />
            <small v-if="errors.programs_requested" class="p-error">{{ errors.programs_requested }}</small>
          </div>

          <div class="form-field">
            <label for="priority_score" >Priority Score</label>
            <InputNumber
              id="priority_score"
              v-model="formData.priority_score"
              :class="{ 'p-invalid': errors.priority_score }"
              placeholder="Calculated priority score based on homeless status, foster child, income, etc."
            />
            <small v-if="errors.priority_score" class="p-error">{{ errors.priority_score }}</small>
          </div>

          <div class="form-field">
            <label for="homeless_points" >Homeless Points</label>
            <InputNumber
              id="homeless_points"
              v-model="formData.homeless_points"
              :class="{ 'p-invalid': errors.homeless_points }"
              placeholder="15 points if homeless"
            />
            <small v-if="errors.homeless_points" class="p-error">{{ errors.homeless_points }}</small>
          </div>

          <div class="form-field">
            <label for="foster_child_points" >Foster Child Points</label>
            <InputNumber
              id="foster_child_points"
              v-model="formData.foster_child_points"
              :class="{ 'p-invalid': errors.foster_child_points }"
              placeholder="10 points if foster child in household"
            />
            <small v-if="errors.foster_child_points" class="p-error">{{ errors.foster_child_points }}</small>
          </div>

          <div class="form-field">
            <label for="working_parent_points" >Working Parent Points</label>
            <InputNumber
              id="working_parent_points"
              v-model="formData.working_parent_points"
              :class="{ 'p-invalid': errors.working_parent_points }"
              placeholder="5 points if parent is working"
            />
            <small v-if="errors.working_parent_points" class="p-error">{{ errors.working_parent_points }}</small>
          </div>

          <div class="form-field">
            <label for="over_income_points" >Over Income Points</label>
            <InputNumber
              id="over_income_points"
              v-model="formData.over_income_points"
              :class="{ 'p-invalid': errors.over_income_points }"
              placeholder="0 points if over income limits"
            />
            <small v-if="errors.over_income_points" class="p-error">{{ errors.over_income_points }}</small>
          </div>

          <div class="form-field">
            <label for="referral_source" >Referral Source</label>
            <InputText
              id="referral_source"
              v-model="formData.referral_source"
              :class="{ 'p-invalid': errors.referral_source }"
              placeholder="How did you hear about BRCA?"
            />
            <small v-if="errors.referral_source" class="p-error">{{ errors.referral_source }}</small>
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

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="submission_complete"
                v-model="formData.submission_complete"
                :binary="true"
              />
              <label for="submission_complete">Submission Complete</label>
            </div>
          </div>

          <div class="form-field">
            <label for="reviewed_by" >Reviewed By</label>
            <InputText
              id="reviewed_by"
              v-model="formData.reviewed_by"
              :class="{ 'p-invalid': errors.reviewed_by }"
              placeholder="Staff member who reviewed application"
            />
            <small v-if="errors.reviewed_by" class="p-error">{{ errors.reviewed_by }}</small>
          </div>

          <div class="form-field">
            <label for="reviewed_date" >Reviewed Date</label>
            <Calendar
              id="reviewed_date"
              v-model="formData.reviewed_date"
              
              :class="{ 'p-invalid': errors.reviewed_date }"
              placeholder="Select reviewed date"
            />
            <small v-if="errors.reviewed_date" class="p-error">{{ errors.reviewed_date }}</small>
          </div>

          <div class="form-field">
            <label for="determination_date" >Determination Date</label>
            <Calendar
              id="determination_date"
              v-model="formData.determination_date"
              
              :class="{ 'p-invalid': errors.determination_date }"
              placeholder="Select determination date"
            />
            <small v-if="errors.determination_date" class="p-error">{{ errors.determination_date }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="determination_letter_sent"
                v-model="formData.determination_letter_sent"
                :binary="true"
              />
              <label for="determination_letter_sent">Determination Letter Sent</label>
            </div>
          </div>

          <div class="form-field">
            <label for="determination_letter_sent_date" >Determination Letter Sent Date</label>
            <Calendar
              id="determination_letter_sent_date"
              v-model="formData.determination_letter_sent_date"
              
              :class="{ 'p-invalid': errors.determination_letter_sent_date }"
              placeholder="Select determination letter sent date"
            />
            <small v-if="errors.determination_letter_sent_date" class="p-error">{{ errors.determination_letter_sent_date }}</small>
          </div>

          <div class="form-field">
            <label for="notes" >Notes</label>
            <Textarea
              id="notes"
              v-model="formData.notes"
              rows="5"
              :class="{ 'p-invalid': errors.notes }"
              placeholder="Staff notes about this application"
            />
            <small v-if="errors.notes" class="p-error">{{ errors.notes }}</small>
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
import { useApplications } from '../../composables/useApplications';
import type { CreateApplicationRequest, UpdateApplicationRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useApplications();

const isEditMode = computed(() => !!route.params.id);
const applicationId = computed(() => route.params.id as string);

const formData = reactive<CreateApplicationRequest>({
  application_number: '',
  application_date: new Date(),
  application_method: null,
  programs_requested: null,
  priority_score: 0,
  homeless_points: 0,
  foster_child_points: 0,
  working_parent_points: 0,
  over_income_points: 0,
  referral_source: '',
  status: null,
  submission_complete: false,
  reviewed_by: '',
  reviewed_date: new Date(),
  determination_date: new Date(),
  determination_letter_sent: false,
  determination_letter_sent_date: new Date(),
  notes: ''
});

const errors = reactive<Record<string, string>>({});

const application_methodOptions = ['in_person', 'kiosk', 'online_portal', 'phone', 'mail'];
const statusOptions = ['draft', 'submitted', 'under_review', 'documents_needed', 'eligibility_determined', 'approved', 'denied', 'withdrawn'];

const loadApplication = async () => {
  if (isEditMode.value) {
    const application = await fetchOne(applicationId.value);
    Object.assign(formData, application);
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

      const updateData: UpdateApplicationRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateApplicationRequest] = (formData as any)[key];
        }
      });
      await update(applicationId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/applications');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadApplication();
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