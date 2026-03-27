<!-- Generated: components/disasterprograms/DisasterProgramForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit DisasterProgram' : 'Create DisasterProgram' }}</h2>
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
            <label for="program_id" class="required">Program Id</label>
            <InputText
              id="program_id"
              v-model="formData.program_id"
              :class="{ 'p-invalid': errors.program_id }"
              placeholder="Enter program id"
            />
            <small v-if="errors.program_id" class="p-error">{{ errors.program_id }}</small>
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
            <label for="custom_eligibility_rules" >Custom Eligibility Rules</label>
            <InputText
              id="custom_eligibility_rules"
              v-model="formData.custom_eligibility_rules"
              :class="{ 'p-invalid': errors.custom_eligibility_rules }"
              placeholder="Disaster-specific rule overrides (e.g., different income limits)"
            />
            <small v-if="errors.custom_eligibility_rules" class="p-error">{{ errors.custom_eligibility_rules }}</small>
          </div>

          <div class="form-field">
            <label for="funding_available" >Funding Available</label>
            <InputText
              id="funding_available"
              v-model="formData.funding_available"
              :class="{ 'p-invalid': errors.funding_available }"
              placeholder="Budget allocated for this program in this disaster"
            />
            <small v-if="errors.funding_available" class="p-error">{{ errors.funding_available }}</small>
          </div>

          <div class="form-field">
            <label for="funding_used" >Funding Used</label>
            <InputText
              id="funding_used"
              v-model="formData.funding_used"
              :class="{ 'p-invalid': errors.funding_used }"
              placeholder="Enter funding used"
            />
            <small v-if="errors.funding_used" class="p-error">{{ errors.funding_used }}</small>
          </div>

          <div class="form-field">
            <label for="max_applications" >Max Applications</label>
            <InputNumber
              id="max_applications"
              v-model="formData.max_applications"
              :class="{ 'p-invalid': errors.max_applications }"
              placeholder="Cap on number of applications (null = unlimited)"
            />
            <small v-if="errors.max_applications" class="p-error">{{ errors.max_applications }}</small>
          </div>

          <div class="form-field">
            <label for="current_applications" >Current Applications</label>
            <InputNumber
              id="current_applications"
              v-model="formData.current_applications"
              :class="{ 'p-invalid': errors.current_applications }"
              placeholder="Enter current applications"
            />
            <small v-if="errors.current_applications" class="p-error">{{ errors.current_applications }}</small>
          </div>

          <div class="form-field">
            <label for="priority_order" class="required">Priority Order</label>
            <InputNumber
              id="priority_order"
              v-model="formData.priority_order"
              :class="{ 'p-invalid': errors.priority_order }"
              placeholder="Display order in Recovery Roadmap for this disaster"
            />
            <small v-if="errors.priority_order" class="p-error">{{ errors.priority_order }}</small>
          </div>

          <div class="form-field">
            <label for="custom_instructions" >Custom Instructions</label>
            <Textarea
              id="custom_instructions"
              v-model="formData.custom_instructions"
              rows="5"
              :class="{ 'p-invalid': errors.custom_instructions }"
              placeholder="Disaster-specific application instructions"
            />
            <small v-if="errors.custom_instructions" class="p-error">{{ errors.custom_instructions }}</small>
          </div>

          <div class="form-field">
            <label for="application_deadline" >Application Deadline</label>
            <Calendar
              id="application_deadline"
              v-model="formData.application_deadline"
              
              :class="{ 'p-invalid': errors.application_deadline }"
              placeholder="Select application deadline"
            />
            <small v-if="errors.application_deadline" class="p-error">{{ errors.application_deadline }}</small>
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
import { useDisasterPrograms } from '../../composables/useDisasterPrograms';
import type { CreateDisasterProgramRequest, UpdateDisasterProgramRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useDisasterPrograms();

const isEditMode = computed(() => !!route.params.id);
const disasterprogramId = computed(() => route.params.id as string);

const formData = reactive<CreateDisasterProgramRequest>({
  disaster_event_id: null,
  program_id: null,
  is_active: false,
  custom_eligibility_rules: null,
  funding_available: null,
  funding_used: null,
  max_applications: 0,
  current_applications: 0,
  priority_order: 0,
  custom_instructions: '',
  application_deadline: new Date()
});

const errors = reactive<Record<string, string>>({});



const loadDisasterProgram = async () => {
  if (isEditMode.value) {
    const disasterprogram = await fetchOne(disasterprogramId.value);
    Object.assign(formData, disasterprogram);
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

      const updateData: UpdateDisasterProgramRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDisasterProgramRequest] = (formData as any)[key];
        }
      });
      await update(disasterprogramId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/disasterprograms');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDisasterProgram();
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