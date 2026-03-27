<!-- Generated: components/responders/ResponderForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Responder' : 'Create Responder' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="user_id" class="required">User Id</label>
            <InputText
              id="user_id"
              v-model="formData.user_id"
              :class="{ 'p-invalid': errors.user_id }"
              placeholder="Reference to the user account (UUID without FK constraint)"
            />
            <small v-if="errors.user_id" class="p-error">{{ errors.user_id }}</small>
          </div>

          <div class="form-field">
            <label for="certifications" >Certifications</label>
            <InputText
              id="certifications"
              v-model="formData.certifications"
              :class="{ 'p-invalid': errors.certifications }"
              placeholder="List of responder certifications"
            />
            <small v-if="errors.certifications" class="p-error">{{ errors.certifications }}</small>
          </div>

          <div class="form-field">
            <label for="specialties" >Specialties</label>
            <InputText
              id="specialties"
              v-model="formData.specialties"
              :class="{ 'p-invalid': errors.specialties }"
              placeholder="List of responder specialties"
            />
            <small v-if="errors.specialties" class="p-error">{{ errors.specialties }}</small>
          </div>

          <div class="form-field">
            <label for="availability_status" class="required">Availability Status</label>
            <Select
              id="availability_status"
              v-model="formData.availability_status"
              :options="availability_statusOptions"
              :class="{ 'p-invalid': errors.availability_status }"
              placeholder="Select availability status"
            />
            <small v-if="errors.availability_status" class="p-error">{{ errors.availability_status }}</small>
          </div>

          <div class="form-field">
            <label for="contact_number" >Contact Number</label>
            <InputText
              id="contact_number"
              v-model="formData.contact_number"
              :class="{ 'p-invalid': errors.contact_number }"
              placeholder="Primary contact phone number"
            />
            <small v-if="errors.contact_number" class="p-error">{{ errors.contact_number }}</small>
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
import { useResponders } from '../../composables/useResponders';
import type { CreateResponderRequest, UpdateResponderRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useResponders();

const isEditMode = computed(() => !!route.params.id);
const responderId = computed(() => route.params.id as string);

const formData = reactive<CreateResponderRequest>({
  user_id: null,
  certifications: null,
  specialties: null,
  availability_status: null,
  contact_number: ''
});

const errors = reactive<Record<string, string>>({});

const availability_statusOptions = ['available', 'on_duty', 'off_duty', 'unavailable'];

const loadResponder = async () => {
  if (isEditMode.value) {
    const responder = await fetchOne(responderId.value);
    Object.assign(formData, responder);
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

      const updateData: UpdateResponderRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateResponderRequest] = (formData as any)[key];
        }
      });
      await update(responderId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/responders');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadResponder();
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