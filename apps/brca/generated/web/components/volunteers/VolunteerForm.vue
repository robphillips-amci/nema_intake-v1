<!-- Generated: components/volunteers/VolunteerForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Volunteer' : 'Create Volunteer' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="volunteer_number" class="required">Volunteer Number</label>
            <InputText
              id="volunteer_number"
              v-model="formData.volunteer_number"
              :class="{ 'p-invalid': errors.volunteer_number }"
              placeholder="Enter volunteer number"
            />
            <small v-if="errors.volunteer_number" class="p-error">{{ errors.volunteer_number }}</small>
          </div>

          <div class="form-field">
            <label for="volunteer_type" class="required">Volunteer Type</label>
            <Select
              id="volunteer_type"
              v-model="formData.volunteer_type"
              :options="volunteer_typeOptions"
              :class="{ 'p-invalid': errors.volunteer_type }"
              placeholder="Select volunteer type"
            />
            <small v-if="errors.volunteer_type" class="p-error">{{ errors.volunteer_type }}</small>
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
            <label for="start_date" >Start Date</label>
            <Calendar
              id="start_date"
              v-model="formData.start_date"
              
              :class="{ 'p-invalid': errors.start_date }"
              placeholder="Select start date"
            />
            <small v-if="errors.start_date" class="p-error">{{ errors.start_date }}</small>
          </div>

          <div class="form-field">
            <label for="end_date" >End Date</label>
            <Calendar
              id="end_date"
              v-model="formData.end_date"
              
              :class="{ 'p-invalid': errors.end_date }"
              placeholder="Select end date"
            />
            <small v-if="errors.end_date" class="p-error">{{ errors.end_date }}</small>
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
            <label for="background_check_status" class="required">Background Check Status</label>
            <Select
              id="background_check_status"
              v-model="formData.background_check_status"
              :options="background_check_statusOptions"
              :class="{ 'p-invalid': errors.background_check_status }"
              placeholder="Select background check status"
            />
            <small v-if="errors.background_check_status" class="p-error">{{ errors.background_check_status }}</small>
          </div>

          <div class="form-field">
            <label for="background_check_date" >Background Check Date</label>
            <Calendar
              id="background_check_date"
              v-model="formData.background_check_date"
              
              :class="{ 'p-invalid': errors.background_check_date }"
              placeholder="Select background check date"
            />
            <small v-if="errors.background_check_date" class="p-error">{{ errors.background_check_date }}</small>
          </div>

          <div class="form-field">
            <label for="background_check_expiration" >Background Check Expiration</label>
            <Calendar
              id="background_check_expiration"
              v-model="formData.background_check_expiration"
              
              :class="{ 'p-invalid': errors.background_check_expiration }"
              placeholder="Select background check expiration"
            />
            <small v-if="errors.background_check_expiration" class="p-error">{{ errors.background_check_expiration }}</small>
          </div>

          <div class="form-field">
            <label for="skills_interests" >Skills Interests</label>
            <InputText
              id="skills_interests"
              v-model="formData.skills_interests"
              :class="{ 'p-invalid': errors.skills_interests }"
              placeholder="Skills and interests (tutoring, gardening, clerical, mentoring, etc.)"
            />
            <small v-if="errors.skills_interests" class="p-error">{{ errors.skills_interests }}</small>
          </div>

          <div class="form-field">
            <label for="availability" >Availability</label>
            <InputText
              id="availability"
              v-model="formData.availability"
              :class="{ 'p-invalid': errors.availability }"
              placeholder="Enter availability"
            />
            <small v-if="errors.availability" class="p-error">{{ errors.availability }}</small>
          </div>

          <div class="form-field">
            <label for="placements" >Placements</label>
            <InputText
              id="placements"
              v-model="formData.placements"
              :class="{ 'p-invalid': errors.placements }"
              placeholder="Volunteer can serve at multiple sites"
            />
            <small v-if="errors.placements" class="p-error">{{ errors.placements }}</small>
          </div>

          <div class="form-field">
            <label for="training_completed" >Training Completed</label>
            <InputText
              id="training_completed"
              v-model="formData.training_completed"
              :class="{ 'p-invalid': errors.training_completed }"
              placeholder="Enter training completed"
            />
            <small v-if="errors.training_completed" class="p-error">{{ errors.training_completed }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="required_training_complete"
                v-model="formData.required_training_complete"
                :binary="true"
              />
              <label for="required_training_complete">Required Training Complete</label>
            </div>
          </div>

          <div class="form-field">
            <label for="hours_summary" >Hours Summary</label>
            <InputText
              id="hours_summary"
              v-model="formData.hours_summary"
              :class="{ 'p-invalid': errors.hours_summary }"
              placeholder="Calculated from time entry records"
            />
            <small v-if="errors.hours_summary" class="p-error">{{ errors.hours_summary }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="stipend_eligible"
                v-model="formData.stipend_eligible"
                :binary="true"
              />
              <label for="stipend_eligible">Stipend Eligible</label>
            </div>
          </div>

          <div class="form-field">
            <label for="stipend_amount_monthly" >Stipend Amount Monthly</label>
            <InputText
              id="stipend_amount_monthly"
              v-model="formData.stipend_amount_monthly"
              :class="{ 'p-invalid': errors.stipend_amount_monthly }"
              placeholder="For FGP (typically small stipend like $3/hour)"
            />
            <small v-if="errors.stipend_amount_monthly" class="p-error">{{ errors.stipend_amount_monthly }}</small>
          </div>

          <div class="form-field">
            <label for="hourly_wage" >Hourly Wage</label>
            <InputText
              id="hourly_wage"
              v-model="formData.hourly_wage"
              :class="{ 'p-invalid': errors.hourly_wage }"
              placeholder="For SCSEP (minimum wage, part-time paid training position)"
            />
            <small v-if="errors.hourly_wage" class="p-error">{{ errors.hourly_wage }}</small>
          </div>

          <div class="form-field">
            <label for="recognition_awards" >Recognition Awards</label>
            <InputText
              id="recognition_awards"
              v-model="formData.recognition_awards"
              :class="{ 'p-invalid': errors.recognition_awards }"
              placeholder="Enter recognition awards"
            />
            <small v-if="errors.recognition_awards" class="p-error">{{ errors.recognition_awards }}</small>
          </div>

          <div class="form-field">
            <label for="exit_reason" >Exit Reason</label>
            <Select
              id="exit_reason"
              v-model="formData.exit_reason"
              :options="exit_reasonOptions"
              :class="{ 'p-invalid': errors.exit_reason }"
              placeholder="Select exit reason"
            />
            <small v-if="errors.exit_reason" class="p-error">{{ errors.exit_reason }}</small>
          </div>

          <div class="form-field">
            <label for="exit_notes" >Exit Notes</label>
            <Textarea
              id="exit_notes"
              v-model="formData.exit_notes"
              rows="5"
              :class="{ 'p-invalid': errors.exit_notes }"
              placeholder="Enter exit notes"
            />
            <small v-if="errors.exit_notes" class="p-error">{{ errors.exit_notes }}</small>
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
import { useVolunteers } from '../../composables/useVolunteers';
import type { CreateVolunteerRequest, UpdateVolunteerRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useVolunteers();

const isEditMode = computed(() => !!route.params.id);
const volunteerId = computed(() => route.params.id as string);

const formData = reactive<CreateVolunteerRequest>({
  volunteer_number: '',
  volunteer_type: null,
  application_date: new Date(),
  start_date: new Date(),
  end_date: new Date(),
  status: null,
  background_check_status: null,
  background_check_date: new Date(),
  background_check_expiration: new Date(),
  skills_interests: null,
  availability: null,
  placements: null,
  training_completed: null,
  required_training_complete: false,
  hours_summary: null,
  stipend_eligible: false,
  stipend_amount_monthly: null,
  hourly_wage: null,
  recognition_awards: null,
  exit_reason: null,
  exit_notes: ''
});

const errors = reactive<Record<string, string>>({});

const volunteer_typeOptions = ['foster_grandparent_program', 'scsep', 'head_start_parent', 'general_volunteer'];
const statusOptions = ['applied', 'background_check_pending', 'training', 'active', 'inactive_temporary', 'inactive_medical_leave', 'completed', 'withdrawn', 'terminated'];
const background_check_statusOptions = ['not_started', 'pending', 'cleared', 'concerns', 'failed'];
const exit_reasonOptions = ['program_completed', 'moved_away', 'health_reasons', 'schedule_conflict', 'found_employment', 'personal_reasons', 'deceased', 'policy_violation'];

const loadVolunteer = async () => {
  if (isEditMode.value) {
    const volunteer = await fetchOne(volunteerId.value);
    Object.assign(formData, volunteer);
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

      const updateData: UpdateVolunteerRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateVolunteerRequest] = (formData as any)[key];
        }
      });
      await update(volunteerId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/volunteers');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadVolunteer();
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