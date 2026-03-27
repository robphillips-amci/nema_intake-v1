<!-- Generated: components/households/HouseholdForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Household' : 'Create Household' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="household_number" class="required">Household Number</label>
            <InputText
              id="household_number"
              v-model="formData.household_number"
              :class="{ 'p-invalid': errors.household_number }"
              placeholder="Unique identifier for the household"
            />
            <small v-if="errors.household_number" class="p-error">{{ errors.household_number }}</small>
          </div>

          <div class="form-field">
            <label for="primary_address" class="required">Primary Address</label>
            <InputText
              id="primary_address"
              v-model="formData.primary_address"
              :class="{ 'p-invalid': errors.primary_address }"
              placeholder="Current residential address (PII - encrypted)"
            />
            <small v-if="errors.primary_address" class="p-error">{{ errors.primary_address }}</small>
          </div>

          <div class="form-field">
            <label for="mailing_address" >Mailing Address</label>
            <InputText
              id="mailing_address"
              v-model="formData.mailing_address"
              :class="{ 'p-invalid': errors.mailing_address }"
              placeholder="Mailing address if different from residential (PII - encrypted)"
            />
            <small v-if="errors.mailing_address" class="p-error">{{ errors.mailing_address }}</small>
          </div>

          <div class="form-field">
            <label for="phone_primary" class="required">Phone Primary</label>
            <InputText
              id="phone_primary"
              v-model="formData.phone_primary"
              :class="{ 'p-invalid': errors.phone_primary }"
              placeholder="Enter phone primary"
            />
            <small v-if="errors.phone_primary" class="p-error">{{ errors.phone_primary }}</small>
          </div>

          <div class="form-field">
            <label for="phone_secondary" >Phone Secondary</label>
            <InputText
              id="phone_secondary"
              v-model="formData.phone_secondary"
              :class="{ 'p-invalid': errors.phone_secondary }"
              placeholder="Enter phone secondary"
            />
            <small v-if="errors.phone_secondary" class="p-error">{{ errors.phone_secondary }}</small>
          </div>

          <div class="form-field">
            <label for="email" >Email</label>
            <InputText
              id="email"
              v-model="formData.email"
              :class="{ 'p-invalid': errors.email }"
              placeholder="Enter email"
            />
            <small v-if="errors.email" class="p-error">{{ errors.email }}</small>
          </div>

          <div class="form-field">
            <label for="preferred_contact_method" class="required">Preferred Contact Method</label>
            <Select
              id="preferred_contact_method"
              v-model="formData.preferred_contact_method"
              :options="preferred_contact_methodOptions"
              optionLabel="label"
              optionValue="value"
              :class="{ 'p-invalid': errors.preferred_contact_method }"
              placeholder="Select preferred contact method"
            />
            <small v-if="errors.preferred_contact_method" class="p-error">{{ errors.preferred_contact_method }}</small>
          </div>

          <div class="form-field">
            <label for="preferred_language" class="required">Preferred Language</label>
            <Select
              id="preferred_language"
              v-model="formData.preferred_language"
              :options="preferred_languageOptions"
              optionLabel="label"
              optionValue="value"
              :class="{ 'p-invalid': errors.preferred_language }"
              placeholder="Select preferred language"
            />
            <small v-if="errors.preferred_language" class="p-error">{{ errors.preferred_language }}</small>
          </div>

          <div class="form-field">
            <label for="other_language" >Other Language</label>
            <InputText
              id="other_language"
              v-model="formData.other_language"
              :class="{ 'p-invalid': errors.other_language }"
              placeholder="Specify if preferred_language is 'other'"
            />
            <small v-if="errors.other_language" class="p-error">{{ errors.other_language }}</small>
          </div>

          <div class="form-field">
            <label for="household_size" class="required">Household Size</label>
            <InputNumber
              id="household_size"
              v-model="formData.household_size"
              :class="{ 'p-invalid': errors.household_size }"
              placeholder="Total number of people living in household"
            />
            <small v-if="errors.household_size" class="p-error">{{ errors.household_size }}</small>
          </div>

          <div class="form-field">
            <label for="total_annual_income" class="required">Total Annual Income</label>
            <InputText
              id="total_annual_income"
              v-model="formData.total_annual_income"
              :class="{ 'p-invalid': errors.total_annual_income }"
              placeholder="Combined annual income from all sources"
            />
            <small v-if="errors.total_annual_income" class="p-error">{{ errors.total_annual_income }}</small>
          </div>

          <div class="form-field">
            <label for="income_verified_date" >Income Verified Date</label>
            <Calendar
              id="income_verified_date"
              v-model="formData.income_verified_date"
              
              :class="{ 'p-invalid': errors.income_verified_date }"
              placeholder="Select income verified date"
            />
            <small v-if="errors.income_verified_date" class="p-error">{{ errors.income_verified_date }}</small>
          </div>

          <div class="form-field">
            <label for="income_verification_expiry" >Income Verification Expiry</label>
            <Calendar
              id="income_verification_expiry"
              v-model="formData.income_verification_expiry"
              
              :class="{ 'p-invalid': errors.income_verification_expiry }"
              placeholder="Select income verification expiry"
            />
            <small v-if="errors.income_verification_expiry" class="p-error">{{ errors.income_verification_expiry }}</small>
          </div>

          <div class="form-field">
            <label for="county" class="required">County</label>
            <InputText
              id="county"
              v-model="formData.county"
              :class="{ 'p-invalid': errors.county }"
              placeholder="County of residence for program eligibility"
            />
            <small v-if="errors.county" class="p-error">{{ errors.county }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="homeless"
                v-model="formData.homeless"
                :binary="true"
              />
              <label for="homeless">Homeless</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="veteran_household"
                v-model="formData.veteran_household"
                :binary="true"
              />
              <label for="veteran_household">Veteran Household</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="receives_snap"
                v-model="formData.receives_snap"
                :binary="true"
              />
              <label for="receives_snap">Receives Snap</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="receives_tanf"
                v-model="formData.receives_tanf"
                :binary="true"
              />
              <label for="receives_tanf">Receives Tanf</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="receives_ssi"
                v-model="formData.receives_ssi"
                :binary="true"
              />
              <label for="receives_ssi">Receives Ssi</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="consent_share_information"
                v-model="formData.consent_share_information"
                :binary="true"
              />
              <label for="consent_share_information">Consent Share Information</label>
            </div>
          </div>

          <div class="form-field">
            <label for="consent_date" >Consent Date</label>
            <Calendar
              id="consent_date"
              v-model="formData.consent_date"
              
              :class="{ 'p-invalid': errors.consent_date }"
              placeholder="Select consent date"
            />
            <small v-if="errors.consent_date" class="p-error">{{ errors.consent_date }}</small>
          </div>

          <div class="form-field">
            <label for="status" class="required">Status</label>
            <Select
              id="status"
              v-model="formData.status"
              :options="statusOptions"
              optionLabel="label"
              optionValue="value"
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
import { useHouseholds } from '../../composables/useHouseholds';
import type { CreateHouseholdRequest, UpdateHouseholdRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useHouseholds();

const isEditMode = computed(() => !!route.params.id);
const householdId = computed(() => route.params.id as string);

const formData = reactive<CreateHouseholdRequest>({
  household_number: '',
  primary_address: '',
  mailing_address: '',
  phone_primary: '',
  phone_secondary: '',
  email: '',
  preferred_contact_method: 'phone',
  preferred_language: 'english',
  other_language: '',
  household_size: 1,
  total_annual_income: 0,
  income_verified_date: null,
  income_verification_expiry: null,
  county: '',
  homeless: false,
  veteran_household: false,
  receives_snap: false,
  receives_tanf: false,
  receives_ssi: false,
  consent_share_information: false,
  consent_date: null,
  status: 'active'
});

const errors = reactive<Record<string, string>>({});

const preferred_contact_methodOptions = [
  { label: 'Phone', value: 'phone' },
  { label: 'Text', value: 'text' },
  { label: 'Email', value: 'email' },
  { label: 'Mail', value: 'mail' },
];
const preferred_languageOptions = [
  { label: 'English', value: 'english' },
  { label: 'Spanish', value: 'spanish' },
  { label: 'Other', value: 'other' },
];
const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Archived', value: 'archived' },
];

const loadHousehold = async () => {
  if (isEditMode.value) {
    const household = await fetchOne(householdId.value);
    Object.assign(formData, household);
  }
};

// Convert Date to ISO date string (YYYY-MM-DD)
const formatDate = (date: Date | null | undefined): string | null => {
  if (!date) return null;
  if (date instanceof Date) {
    return date.toISOString().split('T')[0];
  }
  return date;
};

const handleSubmit = async () => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key]);

  try {
    // Prepare data with formatted dates
    const submitData = {
      ...formData,
      income_verified_date: formatDate(formData.income_verified_date),
      income_verification_expiry: formatDate(formData.income_verification_expiry),
      consent_date: formatDate(formData.consent_date),
    };

    if (isEditMode.value) {
      // Filter out system-generated fields before updating
      // Keep version field explicitly for optimistic locking
      const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at', 'state']);
      const USER_EDITABLE_SYSTEM_FIELDS = new Set(['version']);

      const updateData: UpdateHouseholdRequest = {};
      Object.keys(submitData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateHouseholdRequest] = (submitData as any)[key];
        }
      });
      await update(householdId.value, updateData);
    } else {
      await create(submitData);
    }
    router.push('/households');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadHousehold();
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