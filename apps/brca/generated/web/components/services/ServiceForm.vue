<!-- Generated: components/services/ServiceForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Service' : 'Create Service' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="service_number" class="required">Service Number</label>
            <InputText
              id="service_number"
              v-model="formData.service_number"
              :class="{ 'p-invalid': errors.service_number }"
              placeholder="Enter service number"
            />
            <small v-if="errors.service_number" class="p-error">{{ errors.service_number }}</small>
          </div>

          <div class="form-field">
            <label for="service_category" class="required">Service Category</label>
            <Select
              id="service_category"
              v-model="formData.service_category"
              :options="service_categoryOptions"
              :class="{ 'p-invalid': errors.service_category }"
              placeholder="Select service category"
            />
            <small v-if="errors.service_category" class="p-error">{{ errors.service_category }}</small>
          </div>

          <div class="form-field">
            <label for="service_type" class="required">Service Type</label>
            <InputText
              id="service_type"
              v-model="formData.service_type"
              :class="{ 'p-invalid': errors.service_type }"
              placeholder="Specific service within category (e.g., 'Rent assistance', 'Job training', 'Home-delivered meals')"
            />
            <small v-if="errors.service_type" class="p-error">{{ errors.service_type }}</small>
          </div>

          <div class="form-field">
            <label for="service_date" class="required">Service Date</label>
            <Calendar
              id="service_date"
              v-model="formData.service_date"
              
              :class="{ 'p-invalid': errors.service_date }"
              placeholder="Select service date"
            />
            <small v-if="errors.service_date" class="p-error">{{ errors.service_date }}</small>
          </div>

          <div class="form-field">
            <label for="quantity" >Quantity</label>
            <InputText
              id="quantity"
              v-model="formData.quantity"
              :class="{ 'p-invalid': errors.quantity }"
              placeholder="Amount of service (hours, meals, dollars, etc.)"
            />
            <small v-if="errors.quantity" class="p-error">{{ errors.quantity }}</small>
          </div>

          <div class="form-field">
            <label for="unit" >Unit</label>
            <InputText
              id="unit"
              v-model="formData.unit"
              :class="{ 'p-invalid': errors.unit }"
              placeholder="Unit of measurement (hours, meals, dollars, sessions, etc.)"
            />
            <small v-if="errors.unit" class="p-error">{{ errors.unit }}</small>
          </div>

          <div class="form-field">
            <label for="dollar_value" >Dollar Value</label>
            <InputText
              id="dollar_value"
              v-model="formData.dollar_value"
              :class="{ 'p-invalid': errors.dollar_value }"
              placeholder="Financial value of service provided"
            />
            <small v-if="errors.dollar_value" class="p-error">{{ errors.dollar_value }}</small>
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
            <label for="provided_by" class="required">Provided By</label>
            <InputText
              id="provided_by"
              v-model="formData.provided_by"
              :class="{ 'p-invalid': errors.provided_by }"
              placeholder="Staff member or volunteer who provided service"
            />
            <small v-if="errors.provided_by" class="p-error">{{ errors.provided_by }}</small>
          </div>

          <div class="form-field">
            <label for="location" >Location</label>
            <Select
              id="location"
              v-model="formData.location"
              :options="locationOptions"
              :class="{ 'p-invalid': errors.location }"
              placeholder="Select location"
            />
            <small v-if="errors.location" class="p-error">{{ errors.location }}</small>
          </div>

          <div class="form-field">
            <label for="description" >Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Details about service provided"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="outcome" >Outcome</label>
            <Textarea
              id="outcome"
              v-model="formData.outcome"
              rows="5"
              :class="{ 'p-invalid': errors.outcome }"
              placeholder="Result or impact of service"
            />
            <small v-if="errors.outcome" class="p-error">{{ errors.outcome }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="follow_up_needed"
                v-model="formData.follow_up_needed"
                :binary="true"
              />
              <label for="follow_up_needed">Follow Up Needed</label>
            </div>
          </div>

          <div class="form-field">
            <label for="follow_up_date" >Follow Up Date</label>
            <Calendar
              id="follow_up_date"
              v-model="formData.follow_up_date"
              
              :class="{ 'p-invalid': errors.follow_up_date }"
              placeholder="Select follow up date"
            />
            <small v-if="errors.follow_up_date" class="p-error">{{ errors.follow_up_date }}</small>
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
import { useServices } from '../../composables/useServices';
import type { CreateServiceRequest, UpdateServiceRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useServices();

const isEditMode = computed(() => !!route.params.id);
const serviceId = computed(() => route.params.id as string);

const formData = reactive<CreateServiceRequest>({
  service_number: '',
  service_category: null,
  service_type: '',
  service_date: new Date(),
  quantity: null,
  unit: '',
  dollar_value: null,
  funding_source: null,
  provided_by: '',
  location: null,
  description: '',
  outcome: '',
  follow_up_needed: false,
  follow_up_date: new Date()
});

const errors = reactive<Record<string, string>>({});

const service_categoryOptions = ['emergency_assistance', 'employment_services', 'education_services', 'income_management', 'housing_services', 'health_services', 'nutrition_services', 'childcare_services', 'senior_services', 'transportation', 'legal_services', 'crisis_intervention', 'other'];
const funding_sourceOptions = ['csbg', 'liheap_energy_assistance', 'liheap_weatherization', 'head_start', 'older_americans_act', 'cdbg', 'other_federal', 'state', 'local', 'private_donation'];
const locationOptions = ['office', 'home_visit', 'community_site', 'phone', 'online', 'other'];

const loadService = async () => {
  if (isEditMode.value) {
    const service = await fetchOne(serviceId.value);
    Object.assign(formData, service);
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

      const updateData: UpdateServiceRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateServiceRequest] = (formData as any)[key];
        }
      });
      await update(serviceId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/services');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadService();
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