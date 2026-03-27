<!-- Generated: components/equipment/EquipmentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Equipment' : 'Create Equipment' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="equipment_id" class="required">Equipment Id</label>
            <InputText
              id="equipment_id"
              v-model="formData.equipment_id"
              :class="{ 'p-invalid': errors.equipment_id }"
              placeholder="Unique equipment identifier"
            />
            <small v-if="errors.equipment_id" class="p-error">{{ errors.equipment_id }}</small>
          </div>

          <div class="form-field">
            <label for="description" class="required">Description</label>
            <InputText
              id="description"
              v-model="formData.description"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Equipment description"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="make_model_year" >Make Model Year</label>
            <InputText
              id="make_model_year"
              v-model="formData.make_model_year"
              :class="{ 'p-invalid': errors.make_model_year }"
              placeholder="Manufacturer, model, and year"
            />
            <small v-if="errors.make_model_year" class="p-error">{{ errors.make_model_year }}</small>
          </div>

          <div class="form-field">
            <label for="vin_serial" >Vin Serial</label>
            <InputText
              id="vin_serial"
              v-model="formData.vin_serial"
              :class="{ 'p-invalid': errors.vin_serial }"
              placeholder="VIN or serial number"
            />
            <small v-if="errors.vin_serial" class="p-error">{{ errors.vin_serial }}</small>
          </div>

          <div class="form-field">
            <label for="fema_cost_code" class="required">Fema Cost Code</label>
            <InputText
              id="fema_cost_code"
              v-model="formData.fema_cost_code"
              :class="{ 'p-invalid': errors.fema_cost_code }"
              placeholder="FEMA Schedule of Equipment Rates cost code (e.g., 8497 for Wheel Loader)"
            />
            <small v-if="errors.fema_cost_code" class="p-error">{{ errors.fema_cost_code }}</small>
          </div>

          <div class="form-field">
            <label for="fema_hourly_rate" class="required">Fema Hourly Rate</label>
            <InputText
              id="fema_hourly_rate"
              v-model="formData.fema_hourly_rate"
              :class="{ 'p-invalid': errors.fema_hourly_rate }"
              placeholder="FEMA hourly rate from equipment rate schedule effective at disaster declaration"
            />
            <small v-if="errors.fema_hourly_rate" class="p-error">{{ errors.fema_hourly_rate }}</small>
          </div>

          <div class="form-field">
            <label for="ownership_status" class="required">Ownership Status</label>
            <Select
              id="ownership_status"
              v-model="formData.ownership_status"
              :options="ownership_statusOptions"
              :class="{ 'p-invalid': errors.ownership_status }"
              placeholder="Select ownership status"
            />
            <small v-if="errors.ownership_status" class="p-error">{{ errors.ownership_status }}</small>
          </div>

          <div class="form-field">
            <label for="qr_tag_id" >Qr Tag Id</label>
            <InputText
              id="qr_tag_id"
              v-model="formData.qr_tag_id"
              :class="{ 'p-invalid': errors.qr_tag_id }"
              placeholder="QR code tag ID for field scanning and instant identification"
            />
            <small v-if="errors.qr_tag_id" class="p-error">{{ errors.qr_tag_id }}</small>
          </div>

          <div class="form-field">
            <label for="condition_documentation" >Condition Documentation</label>
            <Textarea
              id="condition_documentation"
              v-model="formData.condition_documentation"
              rows="5"
              :class="{ 'p-invalid': errors.condition_documentation }"
              placeholder="Pre-disaster condition notes for damage comparison"
            />
            <small v-if="errors.condition_documentation" class="p-error">{{ errors.condition_documentation }}</small>
          </div>

          <div class="form-field">
            <label for="normal_department" >Normal Department</label>
            <InputText
              id="normal_department"
              v-model="formData.normal_department"
              :class="{ 'p-invalid': errors.normal_department }"
              placeholder="Department that normally uses this equipment"
            />
            <small v-if="errors.normal_department" class="p-error">{{ errors.normal_department }}</small>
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
import { useEquipments } from '../../composables/useEquipments';
import type { CreateEquipmentRequest, UpdateEquipmentRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useEquipments();

const isEditMode = computed(() => !!route.params.id);
const equipmentId = computed(() => route.params.id as string);

const formData = reactive<CreateEquipmentRequest>({
  equipment_id: '',
  description: '',
  make_model_year: '',
  vin_serial: '',
  fema_cost_code: '',
  fema_hourly_rate: null,
  ownership_status: null,
  qr_tag_id: '',
  condition_documentation: '',
  normal_department: ''
});

const errors = reactive<Record<string, string>>({});

const ownership_statusOptions = ['owned', 'leased', 'rented'];

const loadEquipment = async () => {
  if (isEditMode.value) {
    const equipment = await fetchOne(equipmentId.value);
    Object.assign(formData, equipment);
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

      const updateData: UpdateEquipmentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateEquipmentRequest] = (formData as any)[key];
        }
      });
      await update(equipmentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/equipment');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadEquipment();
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