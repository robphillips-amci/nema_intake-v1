<!-- Generated: components/damageassessments/DamageAssessmentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit DamageAssessment' : 'Create DamageAssessment' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="assessment_id" class="required">Assessment Id</label>
            <InputText
              id="assessment_id"
              v-model="formData.assessment_id"
              :class="{ 'p-invalid': errors.assessment_id }"
              placeholder="Unique assessment identifier"
            />
            <small v-if="errors.assessment_id" class="p-error">{{ errors.assessment_id }}</small>
          </div>

          <div class="form-field">
            <label for="facility_id" class="required">Facility Id</label>
            <InputText
              id="facility_id"
              v-model="formData.facility_id"
              :class="{ 'p-invalid': errors.facility_id }"
              placeholder="Facility being assessed (inherits flood zone, historic status, insurance)"
            />
            <small v-if="errors.facility_id" class="p-error">{{ errors.facility_id }}</small>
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
            <label for="assessment_date" class="required">Assessment Date</label>
            <Calendar
              id="assessment_date"
              v-model="formData.assessment_date"
              
              :class="{ 'p-invalid': errors.assessment_date }"
              placeholder="Select assessment date"
            />
            <small v-if="errors.assessment_date" class="p-error">{{ errors.assessment_date }}</small>
          </div>

          <div class="form-field">
            <label for="assessor_name" class="required">Assessor Name</label>
            <InputText
              id="assessor_name"
              v-model="formData.assessor_name"
              :class="{ 'p-invalid': errors.assessor_name }"
              placeholder="Name of person conducting assessment"
            />
            <small v-if="errors.assessor_name" class="p-error">{{ errors.assessor_name }}</small>
          </div>

          <div class="form-field">
            <label for="damage_category" class="required">Damage Category</label>
            <Select
              id="damage_category"
              v-model="formData.damage_category"
              :options="damage_categoryOptions"
              :class="{ 'p-invalid': errors.damage_category }"
              placeholder="Select damage category"
            />
            <small v-if="errors.damage_category" class="p-error">{{ errors.damage_category }}</small>
          </div>

          <div class="form-field">
            <label for="estimated_damage_cost" >Estimated Damage Cost</label>
            <InputText
              id="estimated_damage_cost"
              v-model="formData.estimated_damage_cost"
              :class="{ 'p-invalid': errors.estimated_damage_cost }"
              placeholder="Preliminary damage cost estimate"
            />
            <small v-if="errors.estimated_damage_cost" class="p-error">{{ errors.estimated_damage_cost }}</small>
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
            <label for="damage_photos" >Damage Photos</label>
            <InputText
              id="damage_photos"
              v-model="formData.damage_photos"
              :class="{ 'p-invalid': errors.damage_photos }"
              placeholder="Photos documenting damage"
            />
            <small v-if="errors.damage_photos" class="p-error">{{ errors.damage_photos }}</small>
          </div>

          <div class="form-field">
            <label for="gps_coordinates" >Gps Coordinates</label>
            <InputText
              id="gps_coordinates"
              v-model="formData.gps_coordinates"
              :class="{ 'p-invalid': errors.gps_coordinates }"
              placeholder="GPS coordinates where damage occurred"
            />
            <small v-if="errors.gps_coordinates" class="p-error">{{ errors.gps_coordinates }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="in_designated_area"
                v-model="formData.in_designated_area"
                :binary="true"
              />
              <label for="in_designated_area">In Designated Area</label>
            </div>
          </div>

          <div class="form-field">
            <label for="preliminary_eligibility" >Preliminary Eligibility</label>
            <Select
              id="preliminary_eligibility"
              v-model="formData.preliminary_eligibility"
              :options="preliminary_eligibilityOptions"
              :class="{ 'p-invalid': errors.preliminary_eligibility }"
              placeholder="Select preliminary eligibility"
            />
            <small v-if="errors.preliminary_eligibility" class="p-error">{{ errors.preliminary_eligibility }}</small>
          </div>

          <div class="form-field">
            <label for="recommended_category" >Recommended Category</label>
            <Select
              id="recommended_category"
              v-model="formData.recommended_category"
              :options="recommended_categoryOptions"
              :class="{ 'p-invalid': errors.recommended_category }"
              placeholder="Select recommended category"
            />
            <small v-if="errors.recommended_category" class="p-error">{{ errors.recommended_category }}</small>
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
import { useDamageAssessments } from '../../composables/useDamageAssessments';
import type { CreateDamageAssessmentRequest, UpdateDamageAssessmentRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useDamageAssessments();

const isEditMode = computed(() => !!route.params.id);
const damageassessmentId = computed(() => route.params.id as string);

const formData = reactive<CreateDamageAssessmentRequest>({
  assessment_id: '',
  facility_id: null,
  disaster_number: '',
  assessment_date: new Date(),
  assessor_name: '',
  damage_category: null,
  estimated_damage_cost: null,
  damage_description: '',
  damage_photos: null,
  gps_coordinates: null,
  in_designated_area: false,
  preliminary_eligibility: null,
  recommended_category: null
});

const errors = reactive<Record<string, string>>({});

const damage_categoryOptions = ['none', 'minor', 'major', 'destroyed'];
const preliminary_eligibilityOptions = ['eligible', 'questionable', 'ineligible', 'needs_ehp_review'];
const recommended_categoryOptions = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

const loadDamageAssessment = async () => {
  if (isEditMode.value) {
    const damageassessment = await fetchOne(damageassessmentId.value);
    Object.assign(formData, damageassessment);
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

      const updateData: UpdateDamageAssessmentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDamageAssessmentRequest] = (formData as any)[key];
        }
      });
      await update(damageassessmentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/damageassessments');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDamageAssessment();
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