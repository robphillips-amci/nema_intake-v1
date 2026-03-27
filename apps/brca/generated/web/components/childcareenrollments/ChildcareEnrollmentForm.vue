<!-- Generated: components/childcareenrollments/ChildcareEnrollmentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit ChildcareEnrollment' : 'Create ChildcareEnrollment' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="child_id" class="required">Child Id</label>
            <InputText
              id="child_id"
              v-model="formData.child_id"
              :class="{ 'p-invalid': errors.child_id }"
              placeholder="Reference to Person entity (must be a child)"
            />
            <small v-if="errors.child_id" class="p-error">{{ errors.child_id }}</small>
          </div>

          <div class="form-field">
            <label for="program_specific_type" class="required">Program Specific Type</label>
            <Select
              id="program_specific_type"
              v-model="formData.program_specific_type"
              :options="program_specific_typeOptions"
              :class="{ 'p-invalid': errors.program_specific_type }"
              placeholder="Select program specific type"
            />
            <small v-if="errors.program_specific_type" class="p-error">{{ errors.program_specific_type }}</small>
          </div>

          <div class="form-field">
            <label for="funded_slot_type" class="required">Funded Slot Type</label>
            <Select
              id="funded_slot_type"
              v-model="formData.funded_slot_type"
              :options="funded_slot_typeOptions"
              :class="{ 'p-invalid': errors.funded_slot_type }"
              placeholder="Select funded slot type"
            />
            <small v-if="errors.funded_slot_type" class="p-error">{{ errors.funded_slot_type }}</small>
          </div>

          <div class="form-field">
            <label for="classroom_id" >Classroom Id</label>
            <InputText
              id="classroom_id"
              v-model="formData.classroom_id"
              :class="{ 'p-invalid': errors.classroom_id }"
              placeholder="Reference to Classroom entity"
            />
            <small v-if="errors.classroom_id" class="p-error">{{ errors.classroom_id }}</small>
          </div>

          <div class="form-field">
            <label for="classroom_name" >Classroom Name</label>
            <InputText
              id="classroom_name"
              v-model="formData.classroom_name"
              :class="{ 'p-invalid': errors.classroom_name }"
              placeholder="e.g., 'Sunshine Room', 'Toddler A'"
            />
            <small v-if="errors.classroom_name" class="p-error">{{ errors.classroom_name }}</small>
          </div>

          <div class="form-field">
            <label for="primary_teacher" >Primary Teacher</label>
            <InputText
              id="primary_teacher"
              v-model="formData.primary_teacher"
              :class="{ 'p-invalid': errors.primary_teacher }"
              placeholder="Lead teacher assigned to this classroom"
            />
            <small v-if="errors.primary_teacher" class="p-error">{{ errors.primary_teacher }}</small>
          </div>

          <div class="form-field">
            <label for="schedule" >Schedule</label>
            <InputText
              id="schedule"
              v-model="formData.schedule"
              :class="{ 'p-invalid': errors.schedule }"
              placeholder="Child's scheduled days and hours"
            />
            <small v-if="errors.schedule" class="p-error">{{ errors.schedule }}</small>
          </div>

          <div class="form-field">
            <label for="transportation" >Transportation</label>
            <InputText
              id="transportation"
              v-model="formData.transportation"
              :class="{ 'p-invalid': errors.transportation }"
              placeholder="Enter transportation"
            />
            <small v-if="errors.transportation" class="p-error">{{ errors.transportation }}</small>
          </div>

          <div class="form-field">
            <label for="authorized_pickups" >Authorized Pickups</label>
            <InputText
              id="authorized_pickups"
              v-model="formData.authorized_pickups"
              :class="{ 'p-invalid': errors.authorized_pickups }"
              placeholder="Who is allowed to pick up child"
            />
            <small v-if="errors.authorized_pickups" class="p-error">{{ errors.authorized_pickups }}</small>
          </div>

          <div class="form-field">
            <label for="special_needs" >Special Needs</label>
            <InputText
              id="special_needs"
              v-model="formData.special_needs"
              :class="{ 'p-invalid': errors.special_needs }"
              placeholder="Enter special needs"
            />
            <small v-if="errors.special_needs" class="p-error">{{ errors.special_needs }}</small>
          </div>

          <div class="form-field">
            <label for="allergies" >Allergies</label>
            <InputText
              id="allergies"
              v-model="formData.allergies"
              :class="{ 'p-invalid': errors.allergies }"
              placeholder="Enter allergies"
            />
            <small v-if="errors.allergies" class="p-error">{{ errors.allergies }}</small>
          </div>

          <div class="form-field">
            <label for="dietary_restrictions" >Dietary Restrictions</label>
            <InputText
              id="dietary_restrictions"
              v-model="formData.dietary_restrictions"
              :class="{ 'p-invalid': errors.dietary_restrictions }"
              placeholder="Enter dietary restrictions"
            />
            <small v-if="errors.dietary_restrictions" class="p-error">{{ errors.dietary_restrictions }}</small>
          </div>

          <div class="form-field">
            <label for="health_requirements_met" >Health Requirements Met</label>
            <InputText
              id="health_requirements_met"
              v-model="formData.health_requirements_met"
              :class="{ 'p-invalid': errors.health_requirements_met }"
              placeholder="Tracking health compliance for Head Start/licensing"
            />
            <small v-if="errors.health_requirements_met" class="p-error">{{ errors.health_requirements_met }}</small>
          </div>

          <div class="form-field">
            <label for="consents" >Consents</label>
            <InputText
              id="consents"
              v-model="formData.consents"
              :class="{ 'p-invalid': errors.consents }"
              placeholder="Enter consents"
            />
            <small v-if="errors.consents" class="p-error">{{ errors.consents }}</small>
          </div>

          <div class="form-field">
            <label for="parent_engagement" >Parent Engagement</label>
            <InputText
              id="parent_engagement"
              v-model="formData.parent_engagement"
              :class="{ 'p-invalid': errors.parent_engagement }"
              placeholder="Enter parent engagement"
            />
            <small v-if="errors.parent_engagement" class="p-error">{{ errors.parent_engagement }}</small>
          </div>

          <div class="form-field">
            <label for="child_outcomes" >Child Outcomes</label>
            <InputText
              id="child_outcomes"
              v-model="formData.child_outcomes"
              :class="{ 'p-invalid': errors.child_outcomes }"
              placeholder="Enter child outcomes"
            />
            <small v-if="errors.child_outcomes" class="p-error">{{ errors.child_outcomes }}</small>
          </div>

          <div class="form-field">
            <label for="attendance_summary" >Attendance Summary</label>
            <InputText
              id="attendance_summary"
              v-model="formData.attendance_summary"
              :class="{ 'p-invalid': errors.attendance_summary }"
              placeholder="Calculated from daily attendance records"
            />
            <small v-if="errors.attendance_summary" class="p-error">{{ errors.attendance_summary }}</small>
          </div>

          <div class="form-field">
            <label for="meals_summary" >Meals Summary</label>
            <InputText
              id="meals_summary"
              v-model="formData.meals_summary"
              :class="{ 'p-invalid': errors.meals_summary }"
              placeholder="Calculated from daily meal records"
            />
            <small v-if="errors.meals_summary" class="p-error">{{ errors.meals_summary }}</small>
          </div>

          <div class="form-field">
            <label for="tuition_amount_monthly" >Tuition Amount Monthly</label>
            <InputText
              id="tuition_amount_monthly"
              v-model="formData.tuition_amount_monthly"
              :class="{ 'p-invalid': errors.tuition_amount_monthly }"
              placeholder="If family pays tuition (over-income or private pay)"
            />
            <small v-if="errors.tuition_amount_monthly" class="p-error">{{ errors.tuition_amount_monthly }}</small>
          </div>

          <div class="form-field">
            <label for="tuition_payment_status" >Tuition Payment Status</label>
            <Select
              id="tuition_payment_status"
              v-model="formData.tuition_payment_status"
              :options="tuition_payment_statusOptions"
              :class="{ 'p-invalid': errors.tuition_payment_status }"
              placeholder="Select tuition payment status"
            />
            <small v-if="errors.tuition_payment_status" class="p-error">{{ errors.tuition_payment_status }}</small>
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
import { useChildcareEnrollments } from '../../composables/useChildcareEnrollments';
import type { CreateChildcareEnrollmentRequest, UpdateChildcareEnrollmentRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useChildcareEnrollments();

const isEditMode = computed(() => !!route.params.id);
const childcareenrollmentId = computed(() => route.params.id as string);

const formData = reactive<CreateChildcareEnrollmentRequest>({
  child_id: '',
  program_specific_type: null,
  funded_slot_type: null,
  classroom_id: '',
  classroom_name: '',
  primary_teacher: '',
  schedule: null,
  transportation: null,
  authorized_pickups: null,
  special_needs: null,
  allergies: null,
  dietary_restrictions: null,
  health_requirements_met: null,
  consents: null,
  parent_engagement: null,
  child_outcomes: null,
  attendance_summary: null,
  meals_summary: null,
  tuition_amount_monthly: null,
  tuition_payment_status: null
});

const errors = reactive<Record<string, string>>({});

const program_specific_typeOptions = ['head_start', 'early_head_start', 'nc_pre_k', 'licensed_daycare'];
const funded_slot_typeOptions = ['head_start_100', 'early_head_start_100', 'nc_pre_k_state', 'head_start_10_over_income', 'private_pay', 'blended'];
const tuition_payment_statusOptions = ['not_applicable', 'current', 'past_due', 'payment_plan'];

const loadChildcareEnrollment = async () => {
  if (isEditMode.value) {
    const childcareenrollment = await fetchOne(childcareenrollmentId.value);
    Object.assign(formData, childcareenrollment);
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

      const updateData: UpdateChildcareEnrollmentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateChildcareEnrollmentRequest] = (formData as any)[key];
        }
      });
      await update(childcareenrollmentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/childcareenrollments');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadChildcareEnrollment();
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