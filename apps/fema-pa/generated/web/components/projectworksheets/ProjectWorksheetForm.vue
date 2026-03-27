<!-- Generated: components/projectworksheets/ProjectWorksheetForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit ProjectWorksheet' : 'Create ProjectWorksheet' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="pw_number" class="required">Pw Number</label>
            <InputText
              id="pw_number"
              v-model="formData.pw_number"
              :class="{ 'p-invalid': errors.pw_number }"
              placeholder="Project Worksheet number"
            />
            <small v-if="errors.pw_number" class="p-error">{{ errors.pw_number }}</small>
          </div>

          <div class="form-field">
            <label for="disaster_number" class="required">Disaster Number</label>
            <InputText
              id="disaster_number"
              v-model="formData.disaster_number"
              :class="{ 'p-invalid': errors.disaster_number }"
              placeholder="FEMA disaster declaration number"
            />
            <small v-if="errors.disaster_number" class="p-error">{{ errors.disaster_number }}</small>
          </div>

          <div class="form-field">
            <label for="fema_pa_id" class="required">Fema Pa Id</label>
            <InputText
              id="fema_pa_id"
              v-model="formData.fema_pa_id"
              :class="{ 'p-invalid': errors.fema_pa_id }"
              placeholder="Applicant's FEMA Public Assistance identifier"
            />
            <small v-if="errors.fema_pa_id" class="p-error">{{ errors.fema_pa_id }}</small>
          </div>

          <div class="form-field">
            <label for="project_title" class="required">Project Title</label>
            <InputText
              id="project_title"
              v-model="formData.project_title"
              :class="{ 'p-invalid': errors.project_title }"
              placeholder="Brief project title"
            />
            <small v-if="errors.project_title" class="p-error">{{ errors.project_title }}</small>
          </div>

          <div class="form-field">
            <label for="damage_description" class="required">Damage Description</label>
            <Textarea
              id="damage_description"
              v-model="formData.damage_description"
              rows="5"
              :class="{ 'p-invalid': errors.damage_description }"
              placeholder="Detailed damage description"
            />
            <small v-if="errors.damage_description" class="p-error">{{ errors.damage_description }}</small>
          </div>

          <div class="form-field">
            <label for="scope_of_work" class="required">Scope Of Work</label>
            <Textarea
              id="scope_of_work"
              v-model="formData.scope_of_work"
              rows="5"
              :class="{ 'p-invalid': errors.scope_of_work }"
              placeholder="Detailed scope of work for repairs/restoration"
            />
            <small v-if="errors.scope_of_work" class="p-error">{{ errors.scope_of_work }}</small>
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
            <label for="project_size" >Project Size</label>
            <Select
              id="project_size"
              v-model="formData.project_size"
              :options="project_sizeOptions"
              :class="{ 'p-invalid': errors.project_size }"
              placeholder="Select project size"
            />
            <small v-if="errors.project_size" class="p-error">{{ errors.project_size }}</small>
          </div>

          <div class="form-field">
            <label for="estimated_cost" class="required">Estimated Cost</label>
            <InputText
              id="estimated_cost"
              v-model="formData.estimated_cost"
              :class="{ 'p-invalid': errors.estimated_cost }"
              placeholder="Estimated project cost"
            />
            <small v-if="errors.estimated_cost" class="p-error">{{ errors.estimated_cost }}</small>
          </div>

          <div class="form-field">
            <label for="actual_cost" >Actual Cost</label>
            <InputText
              id="actual_cost"
              v-model="formData.actual_cost"
              :class="{ 'p-invalid': errors.actual_cost }"
              placeholder="Actual documented cost (required for large projects)"
            />
            <small v-if="errors.actual_cost" class="p-error">{{ errors.actual_cost }}</small>
          </div>

          <div class="form-field">
            <label for="federal_share_percentage" >Federal Share Percentage</label>
            <InputText
              id="federal_share_percentage"
              v-model="formData.federal_share_percentage"
              :class="{ 'p-invalid': errors.federal_share_percentage }"
              placeholder="Federal cost share percentage (typically 75%, can be 90-100%)"
            />
            <small v-if="errors.federal_share_percentage" class="p-error">{{ errors.federal_share_percentage }}</small>
          </div>

          <div class="form-field">
            <label for="incident_start_date" class="required">Incident Start Date</label>
            <Calendar
              id="incident_start_date"
              v-model="formData.incident_start_date"
              
              :class="{ 'p-invalid': errors.incident_start_date }"
              placeholder="Select incident start date"
            />
            <small v-if="errors.incident_start_date" class="p-error">{{ errors.incident_start_date }}</small>
          </div>

          <div class="form-field">
            <label for="incident_end_date" >Incident End Date</label>
            <Calendar
              id="incident_end_date"
              v-model="formData.incident_end_date"
              
              :class="{ 'p-invalid': errors.incident_end_date }"
              placeholder="Select incident end date"
            />
            <small v-if="errors.incident_end_date" class="p-error">{{ errors.incident_end_date }}</small>
          </div>

          <div class="form-field">
            <label for="rpa_submission_deadline" >Rpa Submission Deadline</label>
            <Calendar
              id="rpa_submission_deadline"
              v-model="formData.rpa_submission_deadline"
              
              :class="{ 'p-invalid': errors.rpa_submission_deadline }"
              placeholder="Select rpa submission deadline"
            />
            <small v-if="errors.rpa_submission_deadline" class="p-error">{{ errors.rpa_submission_deadline }}</small>
          </div>

          <div class="form-field">
            <label for="completion_deadline" >Completion Deadline</label>
            <Calendar
              id="completion_deadline"
              v-model="formData.completion_deadline"
              
              :class="{ 'p-invalid': errors.completion_deadline }"
              placeholder="Select completion deadline"
            />
            <small v-if="errors.completion_deadline" class="p-error">{{ errors.completion_deadline }}</small>
          </div>

          <div class="form-field">
            <label for="work_type" class="required">Work Type</label>
            <Select
              id="work_type"
              v-model="formData.work_type"
              :options="work_typeOptions"
              :class="{ 'p-invalid': errors.work_type }"
              placeholder="Select work type"
            />
            <small v-if="errors.work_type" class="p-error">{{ errors.work_type }}</small>
          </div>

          <div class="form-field">
            <label for="primary_facility_id" >Primary Facility Id</label>
            <InputText
              id="primary_facility_id"
              v-model="formData.primary_facility_id"
              :class="{ 'p-invalid': errors.primary_facility_id }"
              placeholder="Primary facility affected by this project"
            />
            <small v-if="errors.primary_facility_id" class="p-error">{{ errors.primary_facility_id }}</small>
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
import { useProjectWorksheets } from '../../composables/useProjectWorksheets';
import type { CreateProjectWorksheetRequest, UpdateProjectWorksheetRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useProjectWorksheets();

const isEditMode = computed(() => !!route.params.id);
const projectworksheetId = computed(() => route.params.id as string);

const formData = reactive<CreateProjectWorksheetRequest>({
  pw_number: '',
  disaster_number: '',
  fema_pa_id: '',
  project_title: '',
  damage_description: '',
  scope_of_work: '',
  category: null,
  project_size: null,
  estimated_cost: null,
  actual_cost: null,
  federal_share_percentage: null,
  incident_start_date: new Date(),
  incident_end_date: new Date(),
  rpa_submission_deadline: new Date(),
  completion_deadline: new Date(),
  work_type: null,
  primary_facility_id: null
});

const errors = reactive<Record<string, string>>({});

const categoryOptions = ['a_debris_removal', 'b_emergency_protective', 'c_roads_bridges', 'd_water_control', 'e_buildings_equipment', 'f_utilities', 'g_parks_recreation'];
const project_sizeOptions = ['small', 'large'];
const work_typeOptions = ['emergency', 'permanent', 'improved_project', 'alternate_project'];

const loadProjectWorksheet = async () => {
  if (isEditMode.value) {
    const projectworksheet = await fetchOne(projectworksheetId.value);
    Object.assign(formData, projectworksheet);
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

      const updateData: UpdateProjectWorksheetRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateProjectWorksheetRequest] = (formData as any)[key];
        }
      });
      await update(projectworksheetId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/projectworksheets');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadProjectWorksheet();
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