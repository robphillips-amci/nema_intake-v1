<!-- Generated: components/locations/LocationForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Location' : 'Create Location' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="name" class="required">Name</label>
            <InputText
              id="name"
              v-model="formData.name"
              :class="{ 'p-invalid': errors.name }"
              placeholder="Name of the location"
            />
            <small v-if="errors.name" class="p-error">{{ errors.name }}</small>
          </div>

          <div class="form-field">
            <label for="address" >Address</label>
            <InputText
              id="address"
              v-model="formData.address"
              :class="{ 'p-invalid': errors.address }"
              placeholder="Physical street address"
            />
            <small v-if="errors.address" class="p-error">{{ errors.address }}</small>
          </div>

          <div class="form-field">
            <label for="coordinates" >Coordinates</label>
            <InputText
              id="coordinates"
              v-model="formData.coordinates"
              :class="{ 'p-invalid': errors.coordinates }"
              placeholder="Geographic coordinates (latitude, longitude)"
            />
            <small v-if="errors.coordinates" class="p-error">{{ errors.coordinates }}</small>
          </div>

          <div class="form-field">
            <label for="capacity" >Capacity</label>
            <InputNumber
              id="capacity"
              v-model="formData.capacity"
              :class="{ 'p-invalid': errors.capacity }"
              placeholder="Maximum capacity of the location"
            />
            <small v-if="errors.capacity" class="p-error">{{ errors.capacity }}</small>
          </div>

          <div class="form-field">
            <label for="type" class="required">Type</label>
            <Select
              id="type"
              v-model="formData.type"
              :options="typeOptions"
              :class="{ 'p-invalid': errors.type }"
              placeholder="Select type"
            />
            <small v-if="errors.type" class="p-error">{{ errors.type }}</small>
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
import { useLocations } from '../../composables/useLocations';
import type { CreateLocationRequest, UpdateLocationRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useLocations();

const isEditMode = computed(() => !!route.params.id);
const locationId = computed(() => route.params.id as string);

const formData = reactive<CreateLocationRequest>({
  name: '',
  address: '',
  coordinates: null,
  capacity: 0,
  type: null
});

const errors = reactive<Record<string, string>>({});

const typeOptions = ['shelter', 'hospital', 'fire_station', 'police_station', 'command_center'];

const loadLocation = async () => {
  if (isEditMode.value) {
    const location = await fetchOne(locationId.value);
    Object.assign(formData, location);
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

      const updateData: UpdateLocationRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateLocationRequest] = (formData as any)[key];
        }
      });
      await update(locationId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/locations');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadLocation();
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