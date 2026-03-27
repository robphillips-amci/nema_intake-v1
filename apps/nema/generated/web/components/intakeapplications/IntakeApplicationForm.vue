<!-- Generated: components/intakeapplications/IntakeApplicationForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit IntakeApplication' : 'Create IntakeApplication' }}</h2>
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
            <label for="survivor_household_id" >Survivor Household Id</label>
            <InputText
              id="survivor_household_id"
              v-model="formData.survivor_household_id"
              :class="{ 'p-invalid': errors.survivor_household_id }"
              placeholder="Created after basic info is collected"
            />
            <small v-if="errors.survivor_household_id" class="p-error">{{ errors.survivor_household_id }}</small>
          </div>

          <div class="form-field">
            <label for="application_number" class="required">Application Number</label>
            <InputText
              id="application_number"
              v-model="formData.application_number"
              :class="{ 'p-invalid': errors.application_number }"
              placeholder="Auto-generated application number"
            />
            <small v-if="errors.application_number" class="p-error">{{ errors.application_number }}</small>
          </div>

          <div class="form-field">
            <label for="verification_code" class="required">Verification Code</label>
            <InputText
              id="verification_code"
              v-model="formData.verification_code"
              :class="{ 'p-invalid': errors.verification_code }"
              placeholder="6-digit code for resuming application (sent via SMS)"
            />
            <small v-if="errors.verification_code" class="p-error">{{ errors.verification_code }}</small>
          </div>

          <div class="form-field">
            <label for="phone_number" class="required">Phone Number</label>
            <InputText
              id="phone_number"
              v-model="formData.phone_number"
              :class="{ 'p-invalid': errors.phone_number }"
              placeholder="Phone number used to start/resume application"
            />
            <small v-if="errors.phone_number" class="p-error">{{ errors.phone_number }}</small>
          </div>

          <div class="form-field">
            <label for="current_section" class="required">Current Section</label>
            <Select
              id="current_section"
              v-model="formData.current_section"
              :options="current_sectionOptions"
              :class="{ 'p-invalid': errors.current_section }"
              placeholder="Select current section"
            />
            <small v-if="errors.current_section" class="p-error">{{ errors.current_section }}</small>
          </div>

          <div class="form-field">
            <label for="current_step" class="required">Current Step</label>
            <InputNumber
              id="current_step"
              v-model="formData.current_step"
              :class="{ 'p-invalid': errors.current_step }"
              placeholder="Current step within the section"
            />
            <small v-if="errors.current_step" class="p-error">{{ errors.current_step }}</small>
          </div>

          <div class="form-field">
            <label for="completed_sections" >Completed Sections</label>
            <InputText
              id="completed_sections"
              v-model="formData.completed_sections"
              :class="{ 'p-invalid': errors.completed_sections }"
              placeholder="List of completed section names"
            />
            <small v-if="errors.completed_sections" class="p-error">{{ errors.completed_sections }}</small>
          </div>

          <div class="form-field">
            <label for="answers" >Answers</label>
            <InputText
              id="answers"
              v-model="formData.answers"
              :class="{ 'p-invalid': errors.answers }"
              placeholder="All survey answers as JSON object"
            />
            <small v-if="errors.answers" class="p-error">{{ errors.answers }}</small>
          </div>

          <div class="form-field">
            <label for="started_at" class="required">Started At</label>
            <Calendar
              id="started_at"
              v-model="formData.started_at"
              showTime
              :class="{ 'p-invalid': errors.started_at }"
              placeholder="Select started at"
            />
            <small v-if="errors.started_at" class="p-error">{{ errors.started_at }}</small>
          </div>

          <div class="form-field">
            <label for="last_saved_at" >Last Saved At</label>
            <Calendar
              id="last_saved_at"
              v-model="formData.last_saved_at"
              showTime
              :class="{ 'p-invalid': errors.last_saved_at }"
              placeholder="Select last saved at"
            />
            <small v-if="errors.last_saved_at" class="p-error">{{ errors.last_saved_at }}</small>
          </div>

          <div class="form-field">
            <label for="submitted_at" >Submitted At</label>
            <Calendar
              id="submitted_at"
              v-model="formData.submitted_at"
              showTime
              :class="{ 'p-invalid': errors.submitted_at }"
              placeholder="Select submitted at"
            />
            <small v-if="errors.submitted_at" class="p-error">{{ errors.submitted_at }}</small>
          </div>

          <div class="form-field">
            <label for="submission_ip" >Submission Ip</label>
            <InputText
              id="submission_ip"
              v-model="formData.submission_ip"
              :class="{ 'p-invalid': errors.submission_ip }"
              placeholder="IP address at submission (for fraud prevention)"
            />
            <small v-if="errors.submission_ip" class="p-error">{{ errors.submission_ip }}</small>
          </div>

          <div class="form-field">
            <label for="device_type" >Device Type</label>
            <Select
              id="device_type"
              v-model="formData.device_type"
              :options="device_typeOptions"
              :class="{ 'p-invalid': errors.device_type }"
              placeholder="Select device type"
            />
            <small v-if="errors.device_type" class="p-error">{{ errors.device_type }}</small>
          </div>

          <div class="form-field">
            <label for="language_used" class="required">Language Used</label>
            <Select
              id="language_used"
              v-model="formData.language_used"
              :options="language_usedOptions"
              :class="{ 'p-invalid': errors.language_used }"
              placeholder="Select language used"
            />
            <small v-if="errors.language_used" class="p-error">{{ errors.language_used }}</small>
          </div>

          <div class="form-field">
            <label for="assisted_by" >Assisted By</label>
            <InputText
              id="assisted_by"
              v-model="formData.assisted_by"
              :class="{ 'p-invalid': errors.assisted_by }"
              placeholder="Case manager ID if application was assisted"
            />
            <small v-if="errors.assisted_by" class="p-error">{{ errors.assisted_by }}</small>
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
import { useIntakeApplications } from '../../composables/useIntakeApplications';
import type { CreateIntakeApplicationRequest, UpdateIntakeApplicationRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useIntakeApplications();

const isEditMode = computed(() => !!route.params.id);
const intakeapplicationId = computed(() => route.params.id as string);

const formData = reactive<CreateIntakeApplicationRequest>({
  disaster_event_id: null,
  survivor_household_id: null,
  application_number: '',
  verification_code: '',
  phone_number: '',
  current_section: null,
  current_step: 0,
  completed_sections: null,
  answers: null,
  started_at: new Date(),
  last_saved_at: new Date(),
  submitted_at: new Date(),
  submission_ip: '',
  device_type: null,
  language_used: null,
  assisted_by: '',
  status: null
});

const errors = reactive<Record<string, string>>({});

const current_sectionOptions = ['contact', 'household', 'members', 'income', 'damage', 'insurance', 'previous_assistance', 'review'];
const device_typeOptions = ['mobile', 'tablet', 'desktop'];
const language_usedOptions = ['english', 'spanish'];
const statusOptions = ['in_progress', 'submitted', 'processing', 'completed', 'abandoned'];

const loadIntakeApplication = async () => {
  if (isEditMode.value) {
    const intakeapplication = await fetchOne(intakeapplicationId.value);
    Object.assign(formData, intakeapplication);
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

      const updateData: UpdateIntakeApplicationRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateIntakeApplicationRequest] = (formData as any)[key];
        }
      });
      await update(intakeapplicationId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/intakeapplications');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadIntakeApplication();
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