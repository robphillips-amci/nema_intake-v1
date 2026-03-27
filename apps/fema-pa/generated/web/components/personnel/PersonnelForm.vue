<!-- Generated: components/personnel/PersonnelForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Personnel' : 'Create Personnel' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="employee_id" class="required">Employee Id</label>
            <InputText
              id="employee_id"
              v-model="formData.employee_id"
              :class="{ 'p-invalid': errors.employee_id }"
              placeholder="Employee ID matching payroll system exactly"
            />
            <small v-if="errors.employee_id" class="p-error">{{ errors.employee_id }}</small>
          </div>

          <div class="form-field">
            <label for="full_name" class="required">Full Name</label>
            <InputText
              id="full_name"
              v-model="formData.full_name"
              :class="{ 'p-invalid': errors.full_name }"
              placeholder="Full name matching payroll records exactly (common FEMA denial reason if mismatch)"
            />
            <small v-if="errors.full_name" class="p-error">{{ errors.full_name }}</small>
          </div>

          <div class="form-field">
            <label for="job_title" class="required">Job Title</label>
            <InputText
              id="job_title"
              v-model="formData.job_title"
              :class="{ 'p-invalid': errors.job_title }"
              placeholder="Employee job title"
            />
            <small v-if="errors.job_title" class="p-error">{{ errors.job_title }}</small>
          </div>

          <div class="form-field">
            <label for="department" class="required">Department</label>
            <InputText
              id="department"
              v-model="formData.department"
              :class="{ 'p-invalid': errors.department }"
              placeholder="Department or division"
            />
            <small v-if="errors.department" class="p-error">{{ errors.department }}</small>
          </div>

          <div class="form-field">
            <label for="hourly_rate" >Hourly Rate</label>
            <InputText
              id="hourly_rate"
              v-model="formData.hourly_rate"
              :class="{ 'p-invalid': errors.hourly_rate }"
              placeholder="Base hourly pay rate (for hourly employees)"
            />
            <small v-if="errors.hourly_rate" class="p-error">{{ errors.hourly_rate }}</small>
          </div>

          <div class="form-field">
            <label for="salary_annual" >Salary Annual</label>
            <InputText
              id="salary_annual"
              v-model="formData.salary_annual"
              :class="{ 'p-invalid': errors.salary_annual }"
              placeholder="Annual salary (for exempt/salaried employees)"
            />
            <small v-if="errors.salary_annual" class="p-error">{{ errors.salary_annual }}</small>
          </div>

          <div class="form-field">
            <label for="budget_status" class="required">Budget Status</label>
            <Select
              id="budget_status"
              v-model="formData.budget_status"
              :options="budget_statusOptions"
              :class="{ 'p-invalid': errors.budget_status }"
              placeholder="Select budget status"
            />
            <small v-if="errors.budget_status" class="p-error">{{ errors.budget_status }}</small>
          </div>

          <div class="form-field">
            <label for="employment_type" class="required">Employment Type</label>
            <Select
              id="employment_type"
              v-model="formData.employment_type"
              :options="employment_typeOptions"
              :class="{ 'p-invalid': errors.employment_type }"
              placeholder="Select employment type"
            />
            <small v-if="errors.employment_type" class="p-error">{{ errors.employment_type }}</small>
          </div>

          <div class="form-field">
            <label for="normal_work_schedule" >Normal Work Schedule</label>
            <InputText
              id="normal_work_schedule"
              v-model="formData.normal_work_schedule"
              :class="{ 'p-invalid': errors.normal_work_schedule }"
              placeholder="Normal work schedule for overtime calculation (e.g., {mon-fri: 8-5, weekly_hours: 40})"
            />
            <small v-if="errors.normal_work_schedule" class="p-error">{{ errors.normal_work_schedule }}</small>
          </div>

          <div class="form-field">
            <label for="fringe_rate_regular" class="required">Fringe Rate Regular</label>
            <InputText
              id="fringe_rate_regular"
              v-model="formData.fringe_rate_regular"
              :class="{ 'p-invalid': errors.fringe_rate_regular }"
              placeholder="Regular-time fringe benefit percentage (typically 40-80%). Calculated using FEMA methodology."
            />
            <small v-if="errors.fringe_rate_regular" class="p-error">{{ errors.fringe_rate_regular }}</small>
          </div>

          <div class="form-field">
            <label for="fringe_rate_overtime" class="required">Fringe Rate Overtime</label>
            <InputText
              id="fringe_rate_overtime"
              v-model="formData.fringe_rate_overtime"
              :class="{ 'p-invalid': errors.fringe_rate_overtime }"
              placeholder="Overtime fringe benefit percentage (typically 10-25%, always lower than regular-time). Fixed benefits don't scale with OT."
            />
            <small v-if="errors.fringe_rate_overtime" class="p-error">{{ errors.fringe_rate_overtime }}</small>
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
import { usePersonnels } from '../../composables/usePersonnels';
import type { CreatePersonnelRequest, UpdatePersonnelRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = usePersonnels();

const isEditMode = computed(() => !!route.params.id);
const personnelId = computed(() => route.params.id as string);

const formData = reactive<CreatePersonnelRequest>({
  employee_id: '',
  full_name: '',
  job_title: '',
  department: '',
  hourly_rate: null,
  salary_annual: null,
  budget_status: null,
  employment_type: null,
  normal_work_schedule: null,
  fringe_rate_regular: null,
  fringe_rate_overtime: null
});

const errors = reactive<Record<string, string>>({});

const budget_statusOptions = ['budgeted', 'unbudgeted'];
const employment_typeOptions = ['permanent', 'temporary', 'seasonal', 'contract'];

const loadPersonnel = async () => {
  if (isEditMode.value) {
    const personnel = await fetchOne(personnelId.value);
    Object.assign(formData, personnel);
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

      const updateData: UpdatePersonnelRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdatePersonnelRequest] = (formData as any)[key];
        }
      });
      await update(personnelId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/personnel');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadPersonnel();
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