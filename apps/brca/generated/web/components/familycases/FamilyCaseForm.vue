<!-- Generated: components/familycases/FamilyCaseForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit FamilyCase' : 'Create FamilyCase' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="case_number" class="required">Case Number</label>
            <InputText
              id="case_number"
              v-model="formData.case_number"
              :class="{ 'p-invalid': errors.case_number }"
              placeholder="Enter case number"
            />
            <small v-if="errors.case_number" class="p-error">{{ errors.case_number }}</small>
          </div>

          <div class="form-field">
            <label for="case_type" class="required">Case Type</label>
            <Select
              id="case_type"
              v-model="formData.case_type"
              :options="case_typeOptions"
              :class="{ 'p-invalid': errors.case_type }"
              placeholder="Select case type"
            />
            <small v-if="errors.case_type" class="p-error">{{ errors.case_type }}</small>
          </div>

          <div class="form-field">
            <label for="open_date" class="required">Open Date</label>
            <Calendar
              id="open_date"
              v-model="formData.open_date"
              
              :class="{ 'p-invalid': errors.open_date }"
              placeholder="Select open date"
            />
            <small v-if="errors.open_date" class="p-error">{{ errors.open_date }}</small>
          </div>

          <div class="form-field">
            <label for="close_date" >Close Date</label>
            <Calendar
              id="close_date"
              v-model="formData.close_date"
              
              :class="{ 'p-invalid': errors.close_date }"
              placeholder="Select close date"
            />
            <small v-if="errors.close_date" class="p-error">{{ errors.close_date }}</small>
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
            <label for="presenting_needs" >Presenting Needs</label>
            <InputText
              id="presenting_needs"
              v-model="formData.presenting_needs"
              :class="{ 'p-invalid': errors.presenting_needs }"
              placeholder="Issues family presented with at intake"
            />
            <small v-if="errors.presenting_needs" class="p-error">{{ errors.presenting_needs }}</small>
          </div>

          <div class="form-field">
            <label for="initial_assessment_date" >Initial Assessment Date</label>
            <Calendar
              id="initial_assessment_date"
              v-model="formData.initial_assessment_date"
              
              :class="{ 'p-invalid': errors.initial_assessment_date }"
              placeholder="Select initial assessment date"
            />
            <small v-if="errors.initial_assessment_date" class="p-error">{{ errors.initial_assessment_date }}</small>
          </div>

          <div class="form-field">
            <label for="initial_assessment_notes" >Initial Assessment Notes</label>
            <Textarea
              id="initial_assessment_notes"
              v-model="formData.initial_assessment_notes"
              rows="5"
              :class="{ 'p-invalid': errors.initial_assessment_notes }"
              placeholder="Case manager's initial assessment"
            />
            <small v-if="errors.initial_assessment_notes" class="p-error">{{ errors.initial_assessment_notes }}</small>
          </div>

          <div class="form-field">
            <label for="family_strengths" >Family Strengths</label>
            <Textarea
              id="family_strengths"
              v-model="formData.family_strengths"
              rows="5"
              :class="{ 'p-invalid': errors.family_strengths }"
              placeholder="Assets and strengths identified"
            />
            <small v-if="errors.family_strengths" class="p-error">{{ errors.family_strengths }}</small>
          </div>

          <div class="form-field">
            <label for="barriers" >Barriers</label>
            <InputText
              id="barriers"
              v-model="formData.barriers"
              :class="{ 'p-invalid': errors.barriers }"
              placeholder="Barriers to self-sufficiency (transportation, childcare, education, language, etc.)"
            />
            <small v-if="errors.barriers" class="p-error">{{ errors.barriers }}</small>
          </div>

          <div class="form-field">
            <label for="goals" >Goals</label>
            <InputText
              id="goals"
              v-model="formData.goals"
              :class="{ 'p-invalid': errors.goals }"
              placeholder="Family Partnership Agreement goals"
            />
            <small v-if="errors.goals" class="p-error">{{ errors.goals }}</small>
          </div>

          <div class="form-field">
            <label for="baseline_snapshot" >Baseline Snapshot</label>
            <InputText
              id="baseline_snapshot"
              v-model="formData.baseline_snapshot"
              :class="{ 'p-invalid': errors.baseline_snapshot }"
              placeholder="Family status at case opening for outcome measurement"
            />
            <small v-if="errors.baseline_snapshot" class="p-error">{{ errors.baseline_snapshot }}</small>
          </div>

          <div class="form-field">
            <label for="outcomes_achieved" >Outcomes Achieved</label>
            <InputText
              id="outcomes_achieved"
              v-model="formData.outcomes_achieved"
              :class="{ 'p-invalid': errors.outcomes_achieved }"
              placeholder="ROMA outcomes achieved during case"
            />
            <small v-if="errors.outcomes_achieved" class="p-error">{{ errors.outcomes_achieved }}</small>
          </div>

          <div class="form-field">
            <label for="last_contact_date" >Last Contact Date</label>
            <Calendar
              id="last_contact_date"
              v-model="formData.last_contact_date"
              
              :class="{ 'p-invalid': errors.last_contact_date }"
              placeholder="Select last contact date"
            />
            <small v-if="errors.last_contact_date" class="p-error">{{ errors.last_contact_date }}</small>
          </div>

          <div class="form-field">
            <label for="contact_frequency" >Contact Frequency</label>
            <Select
              id="contact_frequency"
              v-model="formData.contact_frequency"
              :options="contact_frequencyOptions"
              :class="{ 'p-invalid': errors.contact_frequency }"
              placeholder="Select contact frequency"
            />
            <small v-if="errors.contact_frequency" class="p-error">{{ errors.contact_frequency }}</small>
          </div>

          <div class="form-field">
            <label for="next_scheduled_contact" >Next Scheduled Contact</label>
            <Calendar
              id="next_scheduled_contact"
              v-model="formData.next_scheduled_contact"
              
              :class="{ 'p-invalid': errors.next_scheduled_contact }"
              placeholder="Select next scheduled contact"
            />
            <small v-if="errors.next_scheduled_contact" class="p-error">{{ errors.next_scheduled_contact }}</small>
          </div>

          <div class="form-field">
            <label for="closure_reason" >Closure Reason</label>
            <Select
              id="closure_reason"
              v-model="formData.closure_reason"
              :options="closure_reasonOptions"
              :class="{ 'p-invalid': errors.closure_reason }"
              placeholder="Select closure reason"
            />
            <small v-if="errors.closure_reason" class="p-error">{{ errors.closure_reason }}</small>
          </div>

          <div class="form-field">
            <label for="closure_notes" >Closure Notes</label>
            <Textarea
              id="closure_notes"
              v-model="formData.closure_notes"
              rows="5"
              :class="{ 'p-invalid': errors.closure_notes }"
              placeholder="Enter closure notes"
            />
            <small v-if="errors.closure_notes" class="p-error">{{ errors.closure_notes }}</small>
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
import { useFamilyCases } from '../../composables/useFamilyCases';
import type { CreateFamilyCaseRequest, UpdateFamilyCaseRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useFamilyCases();

const isEditMode = computed(() => !!route.params.id);
const familycaseId = computed(() => route.params.id as string);

const formData = reactive<CreateFamilyCaseRequest>({
  case_number: '',
  case_type: null,
  open_date: new Date(),
  close_date: new Date(),
  status: null,
  presenting_needs: null,
  initial_assessment_date: new Date(),
  initial_assessment_notes: '',
  family_strengths: '',
  barriers: null,
  goals: null,
  baseline_snapshot: null,
  outcomes_achieved: null,
  last_contact_date: new Date(),
  contact_frequency: null,
  next_scheduled_contact: new Date(),
  closure_reason: null,
  closure_notes: '',
  follow_up_date: new Date()
});

const errors = reactive<Record<string, string>>({});

const case_typeOptions = ['comprehensive_case_management', 'emergency_assistance', 'employment_services', 'education_support', 'housing_counseling', 'crisis_intervention'];
const statusOptions = ['intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive'];
const contact_frequencyOptions = ['weekly', 'bi_weekly', 'monthly', 'quarterly', 'as_needed'];
const closure_reasonOptions = ['goals_achieved', 'moved_out_of_area', 'no_longer_eligible', 'client_unresponsive', 'client_declined_services', 'referred_to_other_agency'];

const loadFamilyCase = async () => {
  if (isEditMode.value) {
    const familycase = await fetchOne(familycaseId.value);
    Object.assign(formData, familycase);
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

      const updateData: UpdateFamilyCaseRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateFamilyCaseRequest] = (formData as any)[key];
        }
      });
      await update(familycaseId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/familycases');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadFamilyCase();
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