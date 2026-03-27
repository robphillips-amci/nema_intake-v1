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
            <label for="disaster_event_id" class="required">Disaster Event Id</label>
            <InputText
              id="disaster_event_id"
              v-model="formData.disaster_event_id"
              :class="{ 'p-invalid': errors.disaster_event_id }"
              placeholder="Enter disaster event id"
            />
            <small v-if="errors.disaster_event_id" class="p-error">{{ errors.disaster_event_id }}</small>
          </div>

          <div class="form-field">
            <label for="survivor_household_id" class="required">Survivor Household Id</label>
            <InputText
              id="survivor_household_id"
              v-model="formData.survivor_household_id"
              :class="{ 'p-invalid': errors.survivor_household_id }"
              placeholder="Enter survivor household id"
            />
            <small v-if="errors.survivor_household_id" class="p-error">{{ errors.survivor_household_id }}</small>
          </div>

          <div class="form-field">
            <label for="survivor_id" >Survivor Id</label>
            <InputText
              id="survivor_id"
              v-model="formData.survivor_id"
              :class="{ 'p-invalid': errors.survivor_id }"
              placeholder="If determination is for an individual (not household)"
            />
            <small v-if="errors.survivor_id" class="p-error">{{ errors.survivor_id }}</small>
          </div>

          <div class="form-field">
            <label for="program_id" class="required">Program Id</label>
            <InputText
              id="program_id"
              v-model="formData.program_id"
              :class="{ 'p-invalid': errors.program_id }"
              placeholder="Enter program id"
            />
            <small v-if="errors.program_id" class="p-error">{{ errors.program_id }}</small>
          </div>

          <div class="form-field">
            <label for="intake_application_id" >Intake Application Id</label>
            <InputText
              id="intake_application_id"
              v-model="formData.intake_application_id"
              :class="{ 'p-invalid': errors.intake_application_id }"
              placeholder="The application that triggered this determination"
            />
            <small v-if="errors.intake_application_id" class="p-error">{{ errors.intake_application_id }}</small>
          </div>

          <div class="form-field">
            <label for="determination_number" class="required">Determination Number</label>
            <InputText
              id="determination_number"
              v-model="formData.determination_number"
              :class="{ 'p-invalid': errors.determination_number }"
              placeholder="Enter determination number"
            />
            <small v-if="errors.determination_number" class="p-error">{{ errors.determination_number }}</small>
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
            <label for="categorical_basis" >Categorical Basis</label>
            <InputText
              id="categorical_basis"
              v-model="formData.categorical_basis"
              :class="{ 'p-invalid': errors.categorical_basis }"
              placeholder="If eligible due to categorical eligibility (SNAP, TANF, etc.)"
            />
            <small v-if="errors.categorical_basis" class="p-error">{{ errors.categorical_basis }}</small>
          </div>

          <div class="form-field">
            <label for="income_as_fpl_percent" >Income As Fpl Percent</label>
            <InputText
              id="income_as_fpl_percent"
              v-model="formData.income_as_fpl_percent"
              :class="{ 'p-invalid': errors.income_as_fpl_percent }"
              placeholder="Calculated FPL percentage at time of determination"
            />
            <small v-if="errors.income_as_fpl_percent" class="p-error">{{ errors.income_as_fpl_percent }}</small>
          </div>

          <div class="form-field">
            <label for="rule_results" >Rule Results</label>
            <InputText
              id="rule_results"
              v-model="formData.rule_results"
              :class="{ 'p-invalid': errors.rule_results }"
              placeholder="Detailed results of each rule evaluation"
            />
            <small v-if="errors.rule_results" class="p-error">{{ errors.rule_results }}</small>
          </div>

          <div class="form-field">
            <label for="eligibility_reasons" >Eligibility Reasons</label>
            <InputText
              id="eligibility_reasons"
              v-model="formData.eligibility_reasons"
              :class="{ 'p-invalid': errors.eligibility_reasons }"
              placeholder="Human-readable reasons for determination"
            />
            <small v-if="errors.eligibility_reasons" class="p-error">{{ errors.eligibility_reasons }}</small>
          </div>

          <div class="form-field">
            <label for="estimated_benefit_amount" >Estimated Benefit Amount</label>
            <InputText
              id="estimated_benefit_amount"
              v-model="formData.estimated_benefit_amount"
              :class="{ 'p-invalid': errors.estimated_benefit_amount }"
              placeholder="Estimated benefit amount if eligible"
            />
            <small v-if="errors.estimated_benefit_amount" class="p-error">{{ errors.estimated_benefit_amount }}</small>
          </div>

          <div class="form-field">
            <label for="dob_offset_amount" >Dob Offset Amount</label>
            <InputText
              id="dob_offset_amount"
              v-model="formData.dob_offset_amount"
              :class="{ 'p-invalid': errors.dob_offset_amount }"
              placeholder="Amount deducted due to Duplication of Benefits"
            />
            <small v-if="errors.dob_offset_amount" class="p-error">{{ errors.dob_offset_amount }}</small>
          </div>

          <div class="form-field">
            <label for="net_benefit_amount" >Net Benefit Amount</label>
            <InputText
              id="net_benefit_amount"
              v-model="formData.net_benefit_amount"
              :class="{ 'p-invalid': errors.net_benefit_amount }"
              placeholder="Estimated benefit after DOB offset"
            />
            <small v-if="errors.net_benefit_amount" class="p-error">{{ errors.net_benefit_amount }}</small>
          </div>

          <div class="form-field">
            <label for="determined_at" class="required">Determined At</label>
            <Calendar
              id="determined_at"
              v-model="formData.determined_at"
              showTime
              :class="{ 'p-invalid': errors.determined_at }"
              placeholder="Select determined at"
            />
            <small v-if="errors.determined_at" class="p-error">{{ errors.determined_at }}</small>
          </div>

          <div class="form-field">
            <label for="determined_by" >Determined By</label>
            <InputText
              id="determined_by"
              v-model="formData.determined_by"
              :class="{ 'p-invalid': errors.determined_by }"
              placeholder="Staff ID if manual determination"
            />
            <small v-if="errors.determined_by" class="p-error">{{ errors.determined_by }}</small>
          </div>

          <div class="form-field">
            <label for="override_reason" >Override Reason</label>
            <Textarea
              id="override_reason"
              v-model="formData.override_reason"
              rows="5"
              :class="{ 'p-invalid': errors.override_reason }"
              placeholder="Reason for manual override"
            />
            <small v-if="errors.override_reason" class="p-error">{{ errors.override_reason }}</small>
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
            <label for="next_steps" >Next Steps</label>
            <Textarea
              id="next_steps"
              v-model="formData.next_steps"
              rows="5"
              :class="{ 'p-invalid': errors.next_steps }"
              placeholder="What the survivor should do next"
            />
            <small v-if="errors.next_steps" class="p-error">{{ errors.next_steps }}</small>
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
  disaster_event_id: null,
  survivor_household_id: null,
  survivor_id: null,
  program_id: null,
  intake_application_id: null,
  determination_number: '',
  status: null,
  determination_method: null,
  categorical_basis: '',
  income_as_fpl_percent: null,
  rule_results: null,
  eligibility_reasons: null,
  estimated_benefit_amount: null,
  dob_offset_amount: null,
  net_benefit_amount: null,
  determined_at: new Date(),
  determined_by: '',
  override_reason: '',
  expiration_date: new Date(),
  next_steps: ''
});

const errors = reactive<Record<string, string>>({});

const statusOptions = ['eligible', 'not_eligible', 'conditionally_eligible', 'needs_info', 'pending_review'];
const determination_methodOptions = ['automated', 'manual_override', 'staff_review'];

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