<!-- Generated: components/incidents/IncidentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Incident' : 'Create Incident' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="title" class="required">Title</label>
            <InputText
              id="title"
              v-model="formData.title"
              :class="{ 'p-invalid': errors.title }"
              placeholder="Brief incident summary"
            />
            <small v-if="errors.title" class="p-error">{{ errors.title }}</small>
          </div>

          <div class="form-field">
            <label for="description" >Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Detailed incident description"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="severity" class="required">Severity</label>
            <Select
              id="severity"
              v-model="formData.severity"
              :options="severityOptions"
              :class="{ 'p-invalid': errors.severity }"
              placeholder="Select severity"
            />
            <small v-if="errors.severity" class="p-error">{{ errors.severity }}</small>
          </div>

          <div class="form-field">
            <label for="location" >Location</label>
            <InputText
              id="location"
              v-model="formData.location"
              :class="{ 'p-invalid': errors.location }"
              placeholder="Incident location"
            />
            <small v-if="errors.location" class="p-error">{{ errors.location }}</small>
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
import { useIncidents } from '../../composables/useIncidents';
import type { CreateIncidentRequest, UpdateIncidentRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useIncidents();

const isEditMode = computed(() => !!route.params.id);
const incidentId = computed(() => route.params.id as string);

const formData = reactive<CreateIncidentRequest>({
  title: '',
  description: '',
  severity: null,
  location: ''
});

const errors = reactive<Record<string, string>>({});

const severityOptions = ['low', 'medium', 'critical'];

const loadIncident = async () => {
  if (isEditMode.value) {
    const incident = await fetchOne(incidentId.value);
    Object.assign(formData, incident);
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

      const updateData: UpdateIncidentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateIncidentRequest] = (formData as any)[key];
        }
      });
      await update(incidentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/incidents');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadIncident();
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