<!-- Generated: components/specialconsiderations/SpecialConsiderationForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit SpecialConsideration' : 'Create SpecialConsideration' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="project_worksheet_id" class="required">Project Worksheet Id</label>
            <InputText
              id="project_worksheet_id"
              v-model="formData.project_worksheet_id"
              :class="{ 'p-invalid': errors.project_worksheet_id }"
              placeholder="Project Worksheet being flagged"
            />
            <small v-if="errors.project_worksheet_id" class="p-error">{{ errors.project_worksheet_id }}</small>
          </div>

          <div class="form-field">
            <label for="consideration_type" class="required">Consideration Type</label>
            <Select
              id="consideration_type"
              v-model="formData.consideration_type"
              :options="consideration_typeOptions"
              :class="{ 'p-invalid': errors.consideration_type }"
              placeholder="Select consideration type"
            />
            <small v-if="errors.consideration_type" class="p-error">{{ errors.consideration_type }}</small>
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
            <label for="description" class="required">Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Description of the issue or requirement"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="required_action" >Required Action</label>
            <Textarea
              id="required_action"
              v-model="formData.required_action"
              rows="5"
              :class="{ 'p-invalid': errors.required_action }"
              placeholder="Action required to clear this consideration"
            />
            <small v-if="errors.required_action" class="p-error">{{ errors.required_action }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="auto_generated"
                v-model="formData.auto_generated"
                :binary="true"
              />
              <label for="auto_generated">Auto Generated</label>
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
import { useSpecialConsiderations } from '../../composables/useSpecialConsiderations';
import type { CreateSpecialConsiderationRequest, UpdateSpecialConsiderationRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useSpecialConsiderations();

const isEditMode = computed(() => !!route.params.id);
const specialconsiderationId = computed(() => route.params.id as string);

const formData = reactive<CreateSpecialConsiderationRequest>({
  project_worksheet_id: null,
  consideration_type: null,
  status: null,
  description: '',
  required_action: '',
  auto_generated: false
});

const errors = reactive<Record<string, string>>({});

const consideration_typeOptions = ['insurance', 'floodplain', 'historic_property', 'environmental', 'procurement'];
const statusOptions = ['flagged', 'under_review', 'cleared', 'requires_action'];

const loadSpecialConsideration = async () => {
  if (isEditMode.value) {
    const specialconsideration = await fetchOne(specialconsiderationId.value);
    Object.assign(formData, specialconsideration);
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

      const updateData: UpdateSpecialConsiderationRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateSpecialConsiderationRequest] = (formData as any)[key];
        }
      });
      await update(specialconsiderationId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/specialconsiderations');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadSpecialConsideration();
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