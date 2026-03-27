<!-- Generated: components/eligibilitydeterminations/EligibilityDeterminationForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit EligibilityDetermination' : 'Create EligibilityDetermination' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="determination_number" class="required">Determination Number</label>
            <InputText
              id="determination_number"
              v-model="formData.determination_number"
              :class="{ 'p-invalid': errors.determination_number }"
              placeholder="Unique identifier for this determination"
            />
            <small v-if="errors.determination_number" class="p-error">{{ errors.determination_number }}</small>
          </div>

          <div class="form-field">
            <label for="household_id" class="required">Household Id</label>
            <InputText
              id="household_id"
              v-model="formData.household_id"
              :class="{ 'p-invalid': errors.household_id }"
              placeholder="The household being evaluated"
            />
            <small v-if="errors.household_id" class="p-error">{{ errors.household_id }}</small>
          </div>

          <div class="form-field">
            <label for="person_id" >Person Id</label>
            <InputText
              id="person_id"
              v-model="formData.person_id"
              :class="{ 'p-invalid': errors.person_id }"
              placeholder="The specific person being evaluated (for person-level programs)"
            />
            <small v-if="errors.person_id" class="p-error">{{ errors.person_id }}</small>
          </div>

          <div class="form-field">
            <label for="program_id" class="required">Program Id</label>
            <InputText
              id="program_id"
              v-model="formData.program_id"
              :class="{ 'p-invalid': errors.program_id }"
              placeholder="The program eligibility was determined for"
            />
            <small v-if="errors.program_id" class="p-error">{{ errors.program_id }}</small>
          </div>

          <div class="form-field">
            <label for="application_id" >Application Id</label>
            <InputText
              id="application_id"
              v-model="formData.application_id"
              :class="{ 'p-invalid': errors.application_id }"
              placeholder="The application that triggered this determination (if any)"
            />
            <small v-if="errors.application_id" class="p-error">{{ errors.application_id }}</small>
          </div>

          <div class="form-field">
            <label for="determination_date" class="required">Determination Date</label>
            <Calendar
              id="determination_date"
              v-model="formData.determination_date"
              showTime
              :class="{ 'p-invalid': errors.determination_date }"
              placeholder="Select determination date"
            />
            <small v-if="errors.determination_date" class="p-error">{{ errors.determination_date }}</small>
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
            <label for="determination_method" class="required">Determination Method</label>
            <Select
              id="determination_method"
              v-model="formData.determination_method"
              :options="determination_methodOptions"
              :class="{ 'p-invalid': errors.determination_method }"
              placeholder="Select determination method"
            />
            <small v-if="errors.determination_method" class="p-error">{{ errors.determination_method }}</small>
          </div>

          <div class="form-field">
            <label for="determined_by" >Determined By</label>
            <InputText
              id="determined_by"
              v-model="formData.determined_by"
              :class="{ 'p-invalid': errors.determined_by }"
              placeholder="Staff member who made or overrode determination (null if automated)"
            />
            <small v-if="errors.determined_by" class="p-error">{{ errors.determined_by }}</small>
          </div>

          <div class="form-field">
            <label for="rule_results" class="required">Rule Results</label>
            <InputText
              id="rule_results"
              v-model="formData.rule_results"
              :class="{ 'p-invalid': errors.rule_results }"
              placeholder="Array of {rule_code, rule_name, passed, actual_value, required_value, message}"
            />
            <small v-if="errors.rule_results" class="p-error">{{ errors.rule_results }}</small>
          </div>

          <div class="form-field">
            <label for="rules_passed" class="required">Rules Passed</label>
            <InputNumber
              id="rules_passed"
              v-model="formData.rules_passed"
              :class="{ 'p-invalid': errors.rules_passed }"
              placeholder="Count of rules that passed"
            />
            <small v-if="errors.rules_passed" class="p-error">{{ errors.rules_passed }}</small>
          </div>

          <div class="form-field">
            <label for="rules_failed" class="required">Rules Failed</label>
            <InputNumber
              id="rules_failed"
              v-model="formData.rules_failed"
              :class="{ 'p-invalid': errors.rules_failed }"
              placeholder="Count of rules that failed"
            />
            <small v-if="errors.rules_failed" class="p-error">{{ errors.rules_failed }}</small>
          </div>

          <div class="form-field">
            <label for="rules_total" class="required">Rules Total</label>
            <InputNumber
              id="rules_total"
              v-model="formData.rules_total"
              :class="{ 'p-invalid': errors.rules_total }"
              placeholder="Total rules evaluated"
            />
            <small v-if="errors.rules_total" class="p-error">{{ errors.rules_total }}</small>
          </div>

          <div class="form-field">
            <label for="eligibility_reasons" class="required">Eligibility Reasons</label>
            <InputText
              id="eligibility_reasons"
              v-model="formData.eligibility_reasons"
              :class="{ 'p-invalid': errors.eligibility_reasons }"
              placeholder="Human-readable list of reasons for eligibility or ineligibility"
            />
            <small v-if="errors.eligibility_reasons" class="p-error">{{ errors.eligibility_reasons }}</small>
          </div>

          <div class="form-field">
            <label for="categorical_basis" >Categorical Basis</label>
            <Select
              id="categorical_basis"
              v-model="formData.categorical_basis"
              :options="categorical_basisOptions"
              :class="{ 'p-invalid': errors.categorical_basis }"
              placeholder="Select categorical basis"
            />
            <small v-if="errors.categorical_basis" class="p-error">{{ errors.categorical_basis }}</small>
          </div>

          <div class="form-field">
            <label for="income_data_snapshot" >Income Data Snapshot</label>
            <InputText
              id="income_data_snapshot"
              v-model="formData.income_data_snapshot"
              :class="{ 'p-invalid': errors.income_data_snapshot }"
              placeholder="Snapshot of income data at time of determination"
            />
            <small v-if="errors.income_data_snapshot" class="p-error">{{ errors.income_data_snapshot }}</small>
          </div>

          <div class="form-field">
            <label for="household_data_snapshot" >Household Data Snapshot</label>
            <InputText
              id="household_data_snapshot"
              v-model="formData.household_data_snapshot"
              :class="{ 'p-invalid': errors.household_data_snapshot }"
              placeholder="Snapshot of household data at time of determination"
            />
            <small v-if="errors.household_data_snapshot" class="p-error">{{ errors.household_data_snapshot }}</small>
          </div>

          <div class="form-field">
            <label for="person_data_snapshot" >Person Data Snapshot</label>
            <InputText
              id="person_data_snapshot"
              v-model="formData.person_data_snapshot"
              :class="{ 'p-invalid': errors.person_data_snapshot }"
              placeholder="Snapshot of person data at time of determination (if person-level)"
            />
            <small v-if="errors.person_data_snapshot" class="p-error">{{ errors.person_data_snapshot }}</small>
          </div>

          <div class="form-field">
            <label for="fpl_used" >Fpl Used</label>
            <InputText
              id="fpl_used"
              v-model="formData.fpl_used"
              :class="{ 'p-invalid': errors.fpl_used }"
              placeholder="Federal Poverty Level table used for calculation"
            />
            <small v-if="errors.fpl_used" class="p-error">{{ errors.fpl_used }}</small>
          </div>

          <div class="form-field">
            <label for="income_as_fpl_percent" >Income As Fpl Percent</label>
            <InputText
              id="income_as_fpl_percent"
              v-model="formData.income_as_fpl_percent"
              :class="{ 'p-invalid': errors.income_as_fpl_percent }"
              placeholder="Household income as percentage of FPL at time of determination"
            />
            <small v-if="errors.income_as_fpl_percent" class="p-error">{{ errors.income_as_fpl_percent }}</small>
          </div>

          <div class="form-field">
            <label for="effective_date" class="required">Effective Date</label>
            <Calendar
              id="effective_date"
              v-model="formData.effective_date"
              
              :class="{ 'p-invalid': errors.effective_date }"
              placeholder="Select effective date"
            />
            <small v-if="errors.effective_date" class="p-error">{{ errors.effective_date }}</small>
          </div>

          <div class="form-field">
            <label for="expiration_date" >Expiration Date</label>
            <Calendar
              id="expiration_date"
              v-model="formData.expiration_date"
              
              :class="{ 'p-invalid': errors.expiration_date }"
              placeholder="Select expiration date"
            />
            <small v-if="errors.expiration_date" class="p-error">{{ errors.expiration_date }}</small>
          </div>

          <div class="form-field">
            <label for="override_reason" >Override Reason</label>
            <Textarea
              id="override_reason"
              v-model="formData.override_reason"
              rows="5"
              :class="{ 'p-invalid': errors.override_reason }"
              placeholder="If manually overridden, explanation of why"
            />
            <small v-if="errors.override_reason" class="p-error">{{ errors.override_reason }}</small>
          </div>

          <div class="form-field">
            <label for="notes" >Notes</label>
            <Textarea
              id="notes"
              v-model="formData.notes"
              rows="5"
              :class="{ 'p-invalid': errors.notes }"
              placeholder="Enter notes"
            />
            <small v-if="errors.notes" class="p-error">{{ errors.notes }}</small>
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
import { useEligibilityDeterminations } from '../../composables/useEligibilityDeterminations';
import type { CreateEligibilityDeterminationRequest, UpdateEligibilityDeterminationRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useEligibilityDeterminations();

const isEditMode = computed(() => !!route.params.id);
const eligibilitydeterminationId = computed(() => route.params.id as string);

const formData = reactive<CreateEligibilityDeterminationRequest>({
  determination_number: '',
  household_id: null,
  person_id: null,
  program_id: null,
  application_id: null,
  determination_date: new Date(),
  status: null,
  determination_method: null,
  determined_by: null,
  rule_results: null,
  rules_passed: 0,
  rules_failed: 0,
  rules_total: 0,
  eligibility_reasons: null,
  categorical_basis: null,
  income_data_snapshot: null,
  household_data_snapshot: null,
  person_data_snapshot: null,
  fpl_used: null,
  income_as_fpl_percent: null,
  effective_date: new Date(),
  expiration_date: new Date(),
  override_reason: '',
  notes: ''
});

const errors = reactive<Record<string, string>>({});

const statusOptions = ['eligible', 'not_eligible', 'conditionally_eligible', 'pending_verification', 'pending_documents', 'expired'];
const determination_methodOptions = ['automated', 'manual_override', 'categorical'];
const categorical_basisOptions = ['snap_recipient', 'tanf_recipient', 'ssi_recipient', 'homeless', 'foster_child', 'veteran'];

const loadEligibilityDetermination = async () => {
  if (isEditMode.value) {
    const eligibilitydetermination = await fetchOne(eligibilitydeterminationId.value);
    Object.assign(formData, eligibilitydetermination);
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

      const updateData: UpdateEligibilityDeterminationRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateEligibilityDeterminationRequest] = (formData as any)[key];
        }
      });
      await update(eligibilitydeterminationId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/eligibilitydeterminations');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadEligibilityDetermination();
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