<!-- Generated: components/programs/ProgramForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Program' : 'Create Program' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="program_code" class="required">Program Code</label>
            <InputText
              id="program_code"
              v-model="formData.program_code"
              :class="{ 'p-invalid': errors.program_code }"
              placeholder="Unique short code for the program (e.g., HS, EHS, LIHEAP)"
            />
            <small v-if="errors.program_code" class="p-error">{{ errors.program_code }}</small>
          </div>

          <div class="form-field">
            <label for="name" class="required">Name</label>
            <InputText
              id="name"
              v-model="formData.name"
              :class="{ 'p-invalid': errors.name }"
              placeholder="Full program name"
            />
            <small v-if="errors.name" class="p-error">{{ errors.name }}</small>
          </div>

          <div class="form-field">
            <label for="description" class="required">Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Detailed description of what the program provides"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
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
            <label for="category" class="required">Category</label>
            <Select
              id="category"
              v-model="formData.category"
              :options="categoryOptions"
              :class="{ 'p-invalid': errors.category }"
              placeholder="Select category"
            />
            <small v-if="errors.category" class="p-error">{{ errors.category }}</small>
          </div>

          <div class="form-field">
            <label for="eligibility_summary" class="required">Eligibility Summary</label>
            <Textarea
              id="eligibility_summary"
              v-model="formData.eligibility_summary"
              rows="5"
              :class="{ 'p-invalid': errors.eligibility_summary }"
              placeholder="Human-readable summary of who qualifies for this program"
            />
            <small v-if="errors.eligibility_summary" class="p-error">{{ errors.eligibility_summary }}</small>
          </div>

          <div class="form-field">
            <label for="applies_to" class="required">Applies To</label>
            <Select
              id="applies_to"
              v-model="formData.applies_to"
              :options="applies_toOptions"
              :class="{ 'p-invalid': errors.applies_to }"
              placeholder="Select applies to"
            />
            <small v-if="errors.applies_to" class="p-error">{{ errors.applies_to }}</small>
          </div>

          <div class="form-field">
            <label for="person_role_filter" >Person Role Filter</label>
            <InputText
              id="person_role_filter"
              v-model="formData.person_role_filter"
              :class="{ 'p-invalid': errors.person_role_filter }"
              placeholder="If applies_to=person, which roles are eligible"
            />
            <small v-if="errors.person_role_filter" class="p-error">{{ errors.person_role_filter }}</small>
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
            <label for="application_period" class="required">Application Period</label>
            <Select
              id="application_period"
              v-model="formData.application_period"
              :options="application_periodOptions"
              :class="{ 'p-invalid': errors.application_period }"
              placeholder="Select application period"
            />
            <small v-if="errors.application_period" class="p-error">{{ errors.application_period }}</small>
          </div>

          <div class="form-field">
            <label for="application_open_date" >Application Open Date</label>
            <Calendar
              id="application_open_date"
              v-model="formData.application_open_date"
              
              :class="{ 'p-invalid': errors.application_open_date }"
              placeholder="Select application open date"
            />
            <small v-if="errors.application_open_date" class="p-error">{{ errors.application_open_date }}</small>
          </div>

          <div class="form-field">
            <label for="application_close_date" >Application Close Date</label>
            <Calendar
              id="application_close_date"
              v-model="formData.application_close_date"
              
              :class="{ 'p-invalid': errors.application_close_date }"
              placeholder="Select application close date"
            />
            <small v-if="errors.application_close_date" class="p-error">{{ errors.application_close_date }}</small>
          </div>

          <div class="form-field">
            <label for="max_enrollment" >Max Enrollment</label>
            <InputNumber
              id="max_enrollment"
              v-model="formData.max_enrollment"
              :class="{ 'p-invalid': errors.max_enrollment }"
              placeholder="Maximum number of enrollments allowed (null = unlimited)"
            />
            <small v-if="errors.max_enrollment" class="p-error">{{ errors.max_enrollment }}</small>
          </div>

          <div class="form-field">
            <label for="current_enrollment" >Current Enrollment</label>
            <InputNumber
              id="current_enrollment"
              v-model="formData.current_enrollment"
              :class="{ 'p-invalid': errors.current_enrollment }"
              placeholder="Current number of active enrollments"
            />
            <small v-if="errors.current_enrollment" class="p-error">{{ errors.current_enrollment }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="waitlist_enabled"
                v-model="formData.waitlist_enabled"
                :binary="true"
              />
              <label for="waitlist_enabled">Waitlist Enabled</label>
            </div>
          </div>

          <div class="form-field">
            <label for="required_documents" >Required Documents</label>
            <InputText
              id="required_documents"
              v-model="formData.required_documents"
              :class="{ 'p-invalid': errors.required_documents }"
              placeholder="Documents required for enrollment"
            />
            <small v-if="errors.required_documents" class="p-error">{{ errors.required_documents }}</small>
          </div>

          <div class="form-field">
            <label for="income_limit_fpl_percent" >Income Limit Fpl Percent</label>
            <InputNumber
              id="income_limit_fpl_percent"
              v-model="formData.income_limit_fpl_percent"
              :class="{ 'p-invalid': errors.income_limit_fpl_percent }"
              placeholder="Income limit as percentage of Federal Poverty Level (e.g., 130 = 130% FPL)"
            />
            <small v-if="errors.income_limit_fpl_percent" class="p-error">{{ errors.income_limit_fpl_percent }}</small>
          </div>

          <div class="form-field">
            <label for="categorical_eligibility" >Categorical Eligibility</label>
            <InputText
              id="categorical_eligibility"
              v-model="formData.categorical_eligibility"
              :class="{ 'p-invalid': errors.categorical_eligibility }"
              placeholder="Automatic eligibility if household has any of these statuses"
            />
            <small v-if="errors.categorical_eligibility" class="p-error">{{ errors.categorical_eligibility }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_active"
                v-model="formData.is_active"
                :binary="true"
              />
              <label for="is_active">Is Active</label>
            </div>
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
import { usePrograms } from '../../composables/usePrograms';
import type { CreateProgramRequest, UpdateProgramRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = usePrograms();

const isEditMode = computed(() => !!route.params.id);
const programId = computed(() => route.params.id as string);

const formData = reactive<CreateProgramRequest>({
  program_code: '',
  name: '',
  description: '',
  program_type: null,
  category: null,
  eligibility_summary: '',
  applies_to: null,
  person_role_filter: null,
  funding_source: null,
  application_period: null,
  application_open_date: new Date(),
  application_close_date: new Date(),
  max_enrollment: 0,
  current_enrollment: 0,
  waitlist_enabled: false,
  required_documents: null,
  income_limit_fpl_percent: 0,
  categorical_eligibility: null,
  is_active: false,
  status: null
});

const errors = reactive<Record<string, string>>({});

const program_typeOptions = ['head_start', 'early_head_start', 'nc_prek', 'daycare', 'csbg', 'energy_assistance', 'weatherization', 'senior_meals_home', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_fgp', 'volunteer_scsep'];
const categoryOptions = ['early_childhood', 'energy', 'housing', 'senior_services', 'case_management', 'volunteer'];
const applies_toOptions = ['household', 'person'];
const funding_sourceOptions = ['federal_head_start', 'nc_prek', 'csbg', 'liheap', 'weatherization_doe', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay', 'other'];
const application_periodOptions = ['year_round', 'seasonal', 'waitlist_only'];
const statusOptions = ['active', 'suspended', 'discontinued'];

const loadProgram = async () => {
  if (isEditMode.value) {
    const program = await fetchOne(programId.value);
    Object.assign(formData, program);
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

      const updateData: UpdateProgramRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateProgramRequest] = (formData as any)[key];
        }
      });
      await update(programId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/programs');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadProgram();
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