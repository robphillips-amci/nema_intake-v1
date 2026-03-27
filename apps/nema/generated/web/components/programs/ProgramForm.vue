<!-- Generated: components/programs/ProgramForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Program' : 'Create Program' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="program_code" class="required">Program Code</label>
            <InputText
              id="program_code"
              v-model="formData.program_code"
              :class="{ 'p-invalid': errors.program_code }"
              placeholder="Unique code (e.g., FEMA_IHP_HA, SBA_HOME, RED_CROSS)"
            />
            <small v-if="errors.program_code" class="p-error">{{ errors.program_code }}</small>
          </div>

          <div class="form-field">
            <label for="name" class="required">Name</label>
            <InputText
              id="name"
              v-model="formData.name"
              :class="{ 'p-invalid': errors.name }"
              placeholder="Full program name"
            />
            <small v-if="errors.name" class="p-error">{{ errors.name }}</small>
          </div>

          <div class="form-field">
            <label for="description" class="required">Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="What the program provides"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="program_type" class="required">Program Type</label>
            <Select
              id="program_type"
              v-model="formData.program_type"
              :options="program_typeOptions"
              :class="{ 'p-invalid': errors.program_type }"
              placeholder="Select program type"
            />
            <small v-if="errors.program_type" class="p-error">{{ errors.program_type }}</small>
          </div>

          <div class="form-field">
            <label for="category" class="required">Category</label>
            <Select
              id="category"
              v-model="formData.category"
              :options="categoryOptions"
              :class="{ 'p-invalid': errors.category }"
              placeholder="Select category"
            />
            <small v-if="errors.category" class="p-error">{{ errors.category }}</small>
          </div>

          <div class="form-field">
            <label for="administering_agency" class="required">Administering Agency</label>
            <InputText
              id="administering_agency"
              v-model="formData.administering_agency"
              :class="{ 'p-invalid': errors.administering_agency }"
              placeholder="Agency that runs the program (FEMA, SBA, American Red Cross, etc.)"
            />
            <small v-if="errors.administering_agency" class="p-error">{{ errors.administering_agency }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_federal"
                v-model="formData.is_federal"
                :binary="true"
              />
              <label for="is_federal">Is Federal</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="requires_fema_registration"
                v-model="formData.requires_fema_registration"
                :binary="true"
              />
              <label for="requires_fema_registration">Requires Fema Registration</label>
            </div>
          </div>

          <div class="form-field">
            <label for="external_application_url" >External Application Url</label>
            <InputText
              id="external_application_url"
              v-model="formData.external_application_url"
              :class="{ 'p-invalid': errors.external_application_url }"
              placeholder="URL to external application (for federal programs)"
            />
            <small v-if="errors.external_application_url" class="p-error">{{ errors.external_application_url }}</small>
          </div>

          <div class="form-field">
            <label for="external_application_instructions" >External Application Instructions</label>
            <Textarea
              id="external_application_instructions"
              v-model="formData.external_application_instructions"
              rows="5"
              :class="{ 'p-invalid': errors.external_application_instructions }"
              placeholder="Instructions for applying to external program"
            />
            <small v-if="errors.external_application_instructions" class="p-error">{{ errors.external_application_instructions }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="can_apply_internally"
                v-model="formData.can_apply_internally"
                :binary="true"
              />
              <label for="can_apply_internally">Can Apply Internally</label>
            </div>
          </div>

          <div class="form-field">
            <label for="eligibility_summary" class="required">Eligibility Summary</label>
            <Textarea
              id="eligibility_summary"
              v-model="formData.eligibility_summary"
              rows="5"
              :class="{ 'p-invalid': errors.eligibility_summary }"
              placeholder="Human-readable summary of who qualifies"
            />
            <small v-if="errors.eligibility_summary" class="p-error">{{ errors.eligibility_summary }}</small>
          </div>

          <div class="form-field">
            <label for="applies_to" class="required">Applies To</label>
            <Select
              id="applies_to"
              v-model="formData.applies_to"
              :options="applies_toOptions"
              :class="{ 'p-invalid': errors.applies_to }"
              placeholder="Select applies to"
            />
            <small v-if="errors.applies_to" class="p-error">{{ errors.applies_to }}</small>
          </div>

          <div class="form-field">
            <label for="assistance_type" class="required">Assistance Type</label>
            <Select
              id="assistance_type"
              v-model="formData.assistance_type"
              :options="assistance_typeOptions"
              :class="{ 'p-invalid': errors.assistance_type }"
              placeholder="Select assistance type"
            />
            <small v-if="errors.assistance_type" class="p-error">{{ errors.assistance_type }}</small>
          </div>

          <div class="form-field">
            <label for="max_benefit_amount" >Max Benefit Amount</label>
            <InputText
              id="max_benefit_amount"
              v-model="formData.max_benefit_amount"
              :class="{ 'p-invalid': errors.max_benefit_amount }"
              placeholder="Maximum benefit amount (null if variable or unlimited)"
            />
            <small v-if="errors.max_benefit_amount" class="p-error">{{ errors.max_benefit_amount }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="requires_citizenship"
                v-model="formData.requires_citizenship"
                :binary="true"
              />
              <label for="requires_citizenship">Requires Citizenship</label>
            </div>
          </div>

          <div class="form-field">
            <label for="income_limit_fpl_percent" >Income Limit Fpl Percent</label>
            <InputNumber
              id="income_limit_fpl_percent"
              v-model="formData.income_limit_fpl_percent"
              :class="{ 'p-invalid': errors.income_limit_fpl_percent }"
              placeholder="Income limit as FPL percentage (null if no income test)"
            />
            <small v-if="errors.income_limit_fpl_percent" class="p-error">{{ errors.income_limit_fpl_percent }}</small>
          </div>

          <div class="form-field">
            <label for="dob_category" class="required">Dob Category</label>
            <Select
              id="dob_category"
              v-model="formData.dob_category"
              :options="dob_categoryOptions"
              :class="{ 'p-invalid': errors.dob_category }"
              placeholder="Select dob category"
            />
            <small v-if="errors.dob_category" class="p-error">{{ errors.dob_category }}</small>
          </div>

          <div class="form-field">
            <label for="priority_order" class="required">Priority Order</label>
            <InputNumber
              id="priority_order"
              v-model="formData.priority_order"
              :class="{ 'p-invalid': errors.priority_order }"
              placeholder="Display order in Recovery Roadmap (lower = higher priority)"
            />
            <small v-if="errors.priority_order" class="p-error">{{ errors.priority_order }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_active"
                v-model="formData.is_active"
                :binary="true"
              />
              <label for="is_active">Is Active</label>
            </div>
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
import { usePrograms } from '../../composables/usePrograms';
import type { CreateProgramRequest, UpdateProgramRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = usePrograms();

const isEditMode = computed(() => !!route.params.id);
const programId = computed(() => route.params.id as string);

const formData = reactive<CreateProgramRequest>({
  program_code: '',
  name: '',
  description: '',
  program_type: null,
  category: null,
  administering_agency: '',
  is_federal: false,
  requires_fema_registration: false,
  external_application_url: '',
  external_application_instructions: '',
  can_apply_internally: false,
  eligibility_summary: '',
  applies_to: null,
  assistance_type: null,
  max_benefit_amount: null,
  requires_citizenship: false,
  income_limit_fpl_percent: 0,
  dob_category: null,
  priority_order: 0,
  is_active: false,
  status: null
});

const errors = reactive<Record<string, string>>({});

const program_typeOptions = ['fema_ihp_housing', 'fema_ihp_ona', 'sba_disaster_loan', 'red_cross', 'state_grant', 'county_grant', 'nonprofit', 'utility_assistance', 'crisis_counseling', 'legal_services', 'case_management'];
const categoryOptions = ['housing', 'personal_property', 'financial', 'health', 'employment', 'services'];
const applies_toOptions = ['household', 'individual'];
const assistance_typeOptions = ['cash_grant', 'loan', 'services', 'temporary_housing', 'home_repair', 'personal_property_replacement'];
const dob_categoryOptions = ['fema_ihp', 'insurance', 'sba', 'other_federal', 'state', 'nonprofit', 'exempt'];
const statusOptions = ['active', 'suspended', 'discontinued'];

const loadProgram = async () => {
  if (isEditMode.value) {
    const program = await fetchOne(programId.value);
    Object.assign(formData, program);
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

      const updateData: UpdateProgramRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateProgramRequest] = (formData as any)[key];
        }
      });
      await update(programId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/programs');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadProgram();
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