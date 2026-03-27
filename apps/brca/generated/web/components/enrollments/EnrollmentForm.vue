<!-- Generated: components/enrollments/EnrollmentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Enrollment' : 'Create Enrollment' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="enrollment_number" class="required">Enrollment Number</label>
            <InputText
              id="enrollment_number"
              v-model="formData.enrollment_number"
              :class="{ 'p-invalid': errors.enrollment_number }"
              placeholder="Enter enrollment number"
            />
            <small v-if="errors.enrollment_number" class="p-error">{{ errors.enrollment_number }}</small>
          </div>

          <div class="form-field">
            <label for="program_type" class="required">Program Type</label>
            <Select
              id="program_type"
              v-model="formData.program_type"
              :options="program_typeOptions"
              :class="{ 'p-invalid': errors.program_type }"
              placeholder="Select program type"
            />
            <small v-if="errors.program_type" class="p-error">{{ errors.program_type }}</small>
          </div>

          <div class="form-field">
            <label for="program_year" class="required">Program Year</label>
            <InputText
              id="program_year"
              v-model="formData.program_year"
              :class="{ 'p-invalid': errors.program_year }"
              placeholder="e.g., '2025-2026' for school-year programs"
            />
            <small v-if="errors.program_year" class="p-error">{{ errors.program_year }}</small>
          </div>

          <div class="form-field">
            <label for="funding_source" class="required">Funding Source</label>
            <Select
              id="funding_source"
              v-model="formData.funding_source"
              :options="funding_sourceOptions"
              :class="{ 'p-invalid': errors.funding_source }"
              placeholder="Select funding source"
            />
            <small v-if="errors.funding_source" class="p-error">{{ errors.funding_source }}</small>
          </div>

          <div class="form-field">
            <label for="start_date" class="required">Start Date</label>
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
            <label for="planned_end_date" >Planned End Date</label>
            <Calendar
              id="planned_end_date"
              v-model="formData.planned_end_date"
              
              :class="{ 'p-invalid': errors.planned_end_date }"
              placeholder="Select planned end date"
            />
            <small v-if="errors.planned_end_date" class="p-error">{{ errors.planned_end_date }}</small>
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
            <label for="waitlist_date" >Waitlist Date</label>
            <Calendar
              id="waitlist_date"
              v-model="formData.waitlist_date"
              
              :class="{ 'p-invalid': errors.waitlist_date }"
              placeholder="Select waitlist date"
            />
            <small v-if="errors.waitlist_date" class="p-error">{{ errors.waitlist_date }}</small>
          </div>

          <div class="form-field">
            <label for="waitlist_rank" >Waitlist Rank</label>
            <InputNumber
              id="waitlist_rank"
              v-model="formData.waitlist_rank"
              :class="{ 'p-invalid': errors.waitlist_rank }"
              placeholder="Position on waitlist based on priority score"
            />
            <small v-if="errors.waitlist_rank" class="p-error">{{ errors.waitlist_rank }}</small>
          </div>

          <div class="form-field">
            <label for="enrollment_reason" >Enrollment Reason</label>
            <Textarea
              id="enrollment_reason"
              v-model="formData.enrollment_reason"
              rows="5"
              :class="{ 'p-invalid': errors.enrollment_reason }"
              placeholder="Why enrolling (e.g., child development, parent employment, senior isolation)"
            />
            <small v-if="errors.enrollment_reason" class="p-error">{{ errors.enrollment_reason }}</small>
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
            <label for="exit_reason_detail" >Exit Reason Detail</label>
            <Textarea
              id="exit_reason_detail"
              v-model="formData.exit_reason_detail"
              rows="5"
              :class="{ 'p-invalid': errors.exit_reason_detail }"
              placeholder="Enter exit reason detail"
            />
            <small v-if="errors.exit_reason_detail" class="p-error">{{ errors.exit_reason_detail }}</small>
          </div>

          <div class="form-field">
            <label for="milestones" >Milestones</label>
            <InputText
              id="milestones"
              v-model="formData.milestones"
              :class="{ 'p-invalid': errors.milestones }"
              placeholder="Program-specific milestones (screening completed, home visit done, etc.)"
            />
            <small v-if="errors.milestones" class="p-error">{{ errors.milestones }}</small>
          </div>

          <div class="form-field">
            <label for="recertification_due_date" >Recertification Due Date</label>
            <Calendar
              id="recertification_due_date"
              v-model="formData.recertification_due_date"
              
              :class="{ 'p-invalid': errors.recertification_due_date }"
              placeholder="Select recertification due date"
            />
            <small v-if="errors.recertification_due_date" class="p-error">{{ errors.recertification_due_date }}</small>
          </div>

          <div class="form-field">
            <label for="recertification_status" >Recertification Status</label>
            <Select
              id="recertification_status"
              v-model="formData.recertification_status"
              :options="recertification_statusOptions"
              :class="{ 'p-invalid': errors.recertification_status }"
              placeholder="Select recertification status"
            />
            <small v-if="errors.recertification_status" class="p-error">{{ errors.recertification_status }}</small>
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
import { useEnrollments } from '../../composables/useEnrollments';
import type { CreateEnrollmentRequest, UpdateEnrollmentRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useEnrollments();

const isEditMode = computed(() => !!route.params.id);
const enrollmentId = computed(() => route.params.id as string);

const formData = reactive<CreateEnrollmentRequest>({
  enrollment_number: '',
  program_type: null,
  program_year: '',
  funding_source: null,
  start_date: new Date(),
  end_date: new Date(),
  planned_end_date: new Date(),
  status: null,
  waitlist_date: new Date(),
  waitlist_rank: 0,
  enrollment_reason: '',
  exit_reason: null,
  exit_reason_detail: '',
  milestones: null,
  recertification_due_date: new Date(),
  recertification_status: null
});

const errors = reactive<Record<string, string>>({});

const program_typeOptions = ['head_start', 'early_head_start', 'nc_pre_k', 'daycare', 'csbg_case_management', 'energy_assistance', 'weatherization', 'senior_meals_home_delivered', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_foster_grandparent', 'volunteer_scsep'];
const funding_sourceOptions = ['federal_head_start', 'nc_pre_k', 'csbg', 'liheap', 'weatherization_doe', 'weatherization_liheap', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay'];
const statusOptions = ['waitlisted', 'enrolled', 'active', 'inactive', 'completed', 'withdrawn', 'terminated'];
const exit_reasonOptions = ['program_completed', 'moved_out_of_area', 'family_request', 'enrolled_in_school', 'over_income', 'attendance_issues', 'behavior_issues', 'deceased', 'other'];
const recertification_statusOptions = ['current', 'due_soon', 'overdue', 'in_progress'];

const loadEnrollment = async () => {
  if (isEditMode.value) {
    const enrollment = await fetchOne(enrollmentId.value);
    Object.assign(formData, enrollment);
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

      const updateData: UpdateEnrollmentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateEnrollmentRequest] = (formData as any)[key];
        }
      });
      await update(enrollmentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/enrollments');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadEnrollment();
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