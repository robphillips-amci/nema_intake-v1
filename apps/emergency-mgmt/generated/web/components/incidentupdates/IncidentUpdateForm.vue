<!-- Generated: components/incidentupdates/IncidentUpdateForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit IncidentUpdate' : 'Create IncidentUpdate' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="incident_ref" class="required">Incident Ref</label>
            <InputText
              id="incident_ref"
              v-model="formData.incident_ref"
              :class="{ 'p-invalid': errors.incident_ref }"
              placeholder="Reference to the parent Incident entity"
            />
            <small v-if="errors.incident_ref" class="p-error">{{ errors.incident_ref }}</small>
          </div>

          <div class="form-field">
            <label for="update_text" class="required">Update Text</label>
            <Textarea
              id="update_text"
              v-model="formData.update_text"
              rows="5"
              :class="{ 'p-invalid': errors.update_text }"
              placeholder="Content of the incident update"
            />
            <small v-if="errors.update_text" class="p-error">{{ errors.update_text }}</small>
          </div>

          <div class="form-field">
            <label for="update_type" class="required">Update Type</label>
            <Select
              id="update_type"
              v-model="formData.update_type"
              :options="update_typeOptions"
              :class="{ 'p-invalid': errors.update_type }"
              placeholder="Select update type"
            />
            <small v-if="errors.update_type" class="p-error">{{ errors.update_type }}</small>
          </div>

          <div class="form-field">
            <label for="visibility" class="required">Visibility</label>
            <Select
              id="visibility"
              v-model="formData.visibility"
              :options="visibilityOptions"
              :class="{ 'p-invalid': errors.visibility }"
              placeholder="Select visibility"
            />
            <small v-if="errors.visibility" class="p-error">{{ errors.visibility }}</small>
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
import { useIncidentUpdates } from '../../composables/useIncidentUpdates';
import type { CreateIncidentUpdateRequest, UpdateIncidentUpdateRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useIncidentUpdates();

const isEditMode = computed(() => !!route.params.id);
const incidentupdateId = computed(() => route.params.id as string);

const formData = reactive<CreateIncidentUpdateRequest>({
  incident_ref: null,
  update_text: '',
  update_type: null,
  visibility: null
});

const errors = reactive<Record<string, string>>({});

const update_typeOptions = ['status_change', 'note', 'action_taken', 'resource_deployed'];
const visibilityOptions = ['internal', 'public'];

const loadIncidentUpdate = async () => {
  if (isEditMode.value) {
    const incidentupdate = await fetchOne(incidentupdateId.value);
    Object.assign(formData, incidentupdate);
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

      const updateData: UpdateIncidentUpdateRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateIncidentUpdateRequest] = (formData as any)[key];
        }
      });
      await update(incidentupdateId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/incidentupdates');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadIncidentUpdate();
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