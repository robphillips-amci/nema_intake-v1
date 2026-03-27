<!-- Generated: components/facilities/FacilityForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Facility' : 'Create Facility' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="facility_id" class="required">Facility Id</label>
            <InputText
              id="facility_id"
              v-model="formData.facility_id"
              :class="{ 'p-invalid': errors.facility_id }"
              placeholder="Unique facility identifier"
            />
            <small v-if="errors.facility_id" class="p-error">{{ errors.facility_id }}</small>
          </div>

          <div class="form-field">
            <label for="facility_name" class="required">Facility Name</label>
            <InputText
              id="facility_name"
              v-model="formData.facility_name"
              :class="{ 'p-invalid': errors.facility_name }"
              placeholder="Facility name"
            />
            <small v-if="errors.facility_name" class="p-error">{{ errors.facility_name }}</small>
          </div>

          <div class="form-field">
            <label for="address" class="required">Address</label>
            <InputText
              id="address"
              v-model="formData.address"
              :class="{ 'p-invalid': errors.address }"
              placeholder="Street address"
            />
            <small v-if="errors.address" class="p-error">{{ errors.address }}</small>
          </div>

          <div class="form-field">
            <label for="gps_coordinates" class="required">Gps Coordinates</label>
            <InputText
              id="gps_coordinates"
              v-model="formData.gps_coordinates"
              :class="{ 'p-invalid': errors.gps_coordinates }"
              placeholder="GPS coordinates for geo-validation and API lookups (lat/lng)"
            />
            <small v-if="errors.gps_coordinates" class="p-error">{{ errors.gps_coordinates }}</small>
          </div>

          <div class="form-field">
            <label for="year_built" >Year Built</label>
            <InputNumber
              id="year_built"
              v-model="formData.year_built"
              :class="{ 'p-invalid': errors.year_built }"
              placeholder="Year facility was built (triggers historic property review if ≥45 years old)"
            />
            <small v-if="errors.year_built" class="p-error">{{ errors.year_built }}</small>
          </div>

          <div class="form-field">
            <label for="facility_type" class="required">Facility Type</label>
            <Select
              id="facility_type"
              v-model="formData.facility_type"
              :options="facility_typeOptions"
              :class="{ 'p-invalid': errors.facility_type }"
              placeholder="Select facility type"
            />
            <small v-if="errors.facility_type" class="p-error">{{ errors.facility_type }}</small>
          </div>

          <div class="form-field">
            <label for="replacement_value" >Replacement Value</label>
            <InputText
              id="replacement_value"
              v-model="formData.replacement_value"
              :class="{ 'p-invalid': errors.replacement_value }"
              placeholder="Estimated replacement value"
            />
            <small v-if="errors.replacement_value" class="p-error">{{ errors.replacement_value }}</small>
          </div>

          <div class="form-field">
            <label for="insurance_carrier" >Insurance Carrier</label>
            <InputText
              id="insurance_carrier"
              v-model="formData.insurance_carrier"
              :class="{ 'p-invalid': errors.insurance_carrier }"
              placeholder="Insurance company name"
            />
            <small v-if="errors.insurance_carrier" class="p-error">{{ errors.insurance_carrier }}</small>
          </div>

          <div class="form-field">
            <label for="insurance_coverage_amount" >Insurance Coverage Amount</label>
            <InputText
              id="insurance_coverage_amount"
              v-model="formData.insurance_coverage_amount"
              :class="{ 'p-invalid': errors.insurance_coverage_amount }"
              placeholder="Insurance coverage amount"
            />
            <small v-if="errors.insurance_coverage_amount" class="p-error">{{ errors.insurance_coverage_amount }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_flood_insurance"
                v-model="formData.has_flood_insurance"
                :binary="true"
              />
              <label for="has_flood_insurance">Has Flood Insurance</label>
            </div>
          </div>

          <div class="form-field">
            <label for="flood_zone" >Flood Zone</label>
            <InputText
              id="flood_zone"
              v-model="formData.flood_zone"
              :class="{ 'p-invalid': errors.flood_zone }"
              placeholder="FEMA flood zone designation (auto-populated from NFHL API)"
            />
            <small v-if="errors.flood_zone" class="p-error">{{ errors.flood_zone }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="in_sfha"
                v-model="formData.in_sfha"
                :binary="true"
              />
              <label for="in_sfha">In Sfha</label>
            </div>
          </div>

          <div class="form-field">
            <label for="historic_register_status" >Historic Register Status</label>
            <Select
              id="historic_register_status"
              v-model="formData.historic_register_status"
              :options="historic_register_statusOptions"
              :class="{ 'p-invalid': errors.historic_register_status }"
              placeholder="Select historic register status"
            />
            <small v-if="errors.historic_register_status" class="p-error">{{ errors.historic_register_status }}</small>
          </div>

          <div class="form-field">
            <label for="historic_register_id" >Historic Register Id</label>
            <InputText
              id="historic_register_id"
              v-model="formData.historic_register_id"
              :class="{ 'p-invalid': errors.historic_register_id }"
              placeholder="NRIS reference number if listed on National Register"
            />
            <small v-if="errors.historic_register_id" class="p-error">{{ errors.historic_register_id }}</small>
          </div>

          <div class="form-field">
            <label for="pre_disaster_photos" >Pre Disaster Photos</label>
            <InputText
              id="pre_disaster_photos"
              v-model="formData.pre_disaster_photos"
              :class="{ 'p-invalid': errors.pre_disaster_photos }"
              placeholder="Pre-disaster condition photos for damage comparison"
            />
            <small v-if="errors.pre_disaster_photos" class="p-error">{{ errors.pre_disaster_photos }}</small>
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
import { useFacilitys } from '../../composables/useFacilitys';
import type { CreateFacilityRequest, UpdateFacilityRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useFacilitys();

const isEditMode = computed(() => !!route.params.id);
const facilityId = computed(() => route.params.id as string);

const formData = reactive<CreateFacilityRequest>({
  facility_id: '',
  facility_name: '',
  address: '',
  gps_coordinates: null,
  year_built: 0,
  facility_type: null,
  replacement_value: null,
  insurance_carrier: '',
  insurance_coverage_amount: null,
  has_flood_insurance: false,
  flood_zone: '',
  in_sfha: false,
  historic_register_status: null,
  historic_register_id: '',
  pre_disaster_photos: null
});

const errors = reactive<Record<string, string>>({});

const facility_typeOptions = ['building', 'road', 'bridge', 'utility', 'park', 'water_system', 'wastewater', 'other'];
const historic_register_statusOptions = ['listed', 'eligible', 'not_listed', 'unknown'];

const loadFacility = async () => {
  if (isEditMode.value) {
    const facility = await fetchOne(facilityId.value);
    Object.assign(formData, facility);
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

      const updateData: UpdateFacilityRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateFacilityRequest] = (formData as any)[key];
        }
      });
      await update(facilityId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/facilities');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadFacility();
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