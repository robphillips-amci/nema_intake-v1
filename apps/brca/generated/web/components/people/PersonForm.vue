<!-- Generated: components/people/PersonForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Person' : 'Create Person' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="first_name" class="required">First Name</label>
            <InputText
              id="first_name"
              v-model="formData.first_name"
              :class="{ 'p-invalid': errors.first_name }"
              placeholder="Enter first name"
            />
            <small v-if="errors.first_name" class="p-error">{{ errors.first_name }}</small>
          </div>

          <div class="form-field">
            <label for="middle_name" >Middle Name</label>
            <InputText
              id="middle_name"
              v-model="formData.middle_name"
              :class="{ 'p-invalid': errors.middle_name }"
              placeholder="Enter middle name"
            />
            <small v-if="errors.middle_name" class="p-error">{{ errors.middle_name }}</small>
          </div>

          <div class="form-field">
            <label for="last_name" class="required">Last Name</label>
            <InputText
              id="last_name"
              v-model="formData.last_name"
              :class="{ 'p-invalid': errors.last_name }"
              placeholder="Enter last name"
            />
            <small v-if="errors.last_name" class="p-error">{{ errors.last_name }}</small>
          </div>

          <div class="form-field">
            <label for="suffix" >Suffix</label>
            <InputText
              id="suffix"
              v-model="formData.suffix"
              :class="{ 'p-invalid': errors.suffix }"
              placeholder="Jr., Sr., III, etc."
            />
            <small v-if="errors.suffix" class="p-error">{{ errors.suffix }}</small>
          </div>

          <div class="form-field">
            <label for="date_of_birth" class="required">Date Of Birth</label>
            <Calendar
              id="date_of_birth"
              v-model="formData.date_of_birth"
              
              :class="{ 'p-invalid': errors.date_of_birth }"
              placeholder="Select date of birth"
            />
            <small v-if="errors.date_of_birth" class="p-error">{{ errors.date_of_birth }}</small>
          </div>

          <div class="form-field">
            <label for="age" >Age</label>
            <InputNumber
              id="age"
              v-model="formData.age"
              :class="{ 'p-invalid': errors.age }"
              placeholder="Age in years"
            />
            <small v-if="errors.age" class="p-error">{{ errors.age }}</small>
          </div>

          <div class="form-field">
            <label for="ssn" >Ssn</label>
            <InputText
              id="ssn"
              v-model="formData.ssn"
              :class="{ 'p-invalid': errors.ssn }"
              placeholder="Social Security Number (encrypted, PII)"
            />
            <small v-if="errors.ssn" class="p-error">{{ errors.ssn }}</small>
          </div>

          <div class="form-field">
            <label for="gender" >Gender</label>
            <Select
              id="gender"
              v-model="formData.gender"
              :options="genderOptions"
              optionLabel="label"
              optionValue="value"
              :class="{ 'p-invalid': errors.gender }"
              placeholder="Select gender"
            />
            <small v-if="errors.gender" class="p-error">{{ errors.gender }}</small>
          </div>

          <div class="form-field">
            <label for="race" >Race</label>
            <InputText
              id="race"
              v-model="formData.race"
              :class="{ 'p-invalid': errors.race }"
              placeholder="Can select multiple races"
            />
            <small v-if="errors.race" class="p-error">{{ errors.race }}</small>
          </div>

          <div class="form-field">
            <label for="ethnicity" >Ethnicity</label>
            <Select
              id="ethnicity"
              v-model="formData.ethnicity"
              :options="ethnicityOptions"
              optionLabel="label"
              optionValue="value"
              :class="{ 'p-invalid': errors.ethnicity }"
              placeholder="Select ethnicity"
            />
            <small v-if="errors.ethnicity" class="p-error">{{ errors.ethnicity }}</small>
          </div>

          <div class="form-field">
            <label for="relationship_to_head" class="required">Relationship To Head</label>
            <Select
              id="relationship_to_head"
              v-model="formData.relationship_to_head"
              :options="relationship_to_headOptions"
              optionLabel="label"
              optionValue="value"
              :class="{ 'p-invalid': errors.relationship_to_head }"
              placeholder="Select relationship to head"
            />
            <small v-if="errors.relationship_to_head" class="p-error">{{ errors.relationship_to_head }}</small>
          </div>

          <div class="form-field">
            <label for="roles" >Roles</label>
            <InputText
              id="roles"
              v-model="formData.roles"
              :class="{ 'p-invalid': errors.roles }"
              placeholder="Person can have multiple roles"
            />
            <small v-if="errors.roles" class="p-error">{{ errors.roles }}</small>
          </div>

          <div class="form-field">
            <label for="primary_language" class="required">Primary Language</label>
            <Select
              id="primary_language"
              v-model="formData.primary_language"
              :options="primary_languageOptions"
              optionLabel="label"
              optionValue="value"
              :class="{ 'p-invalid': errors.primary_language }"
              placeholder="Select primary language"
            />
            <small v-if="errors.primary_language" class="p-error">{{ errors.primary_language }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="disabled"
                v-model="formData.disabled"
                :binary="true"
              />
              <label for="disabled">Disabled</label>
            </div>
          </div>

          <div class="form-field">
            <label for="disability_type" >Disability Type</label>
            <InputText
              id="disability_type"
              v-model="formData.disability_type"
              :class="{ 'p-invalid': errors.disability_type }"
              placeholder="Types of disabilities if applicable"
            />
            <small v-if="errors.disability_type" class="p-error">{{ errors.disability_type }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="foster_child"
                v-model="formData.foster_child"
                :binary="true"
              />
              <label for="foster_child">Foster Child</label>
            </div>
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
                id="veteran"
                v-model="formData.veteran"
                :binary="true"
              />
              <label for="veteran">Veteran</label>
            </div>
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
            <label for="phone" >Phone</label>
            <InputText
              id="phone"
              v-model="formData.phone"
              :class="{ 'p-invalid': errors.phone }"
              placeholder="Enter phone"
            />
            <small v-if="errors.phone" class="p-error">{{ errors.phone }}</small>
          </div>

          <div class="form-field">
            <label for="emergency_contact_name" >Emergency Contact Name</label>
            <InputText
              id="emergency_contact_name"
              v-model="formData.emergency_contact_name"
              :class="{ 'p-invalid': errors.emergency_contact_name }"
              placeholder="Enter emergency contact name"
            />
            <small v-if="errors.emergency_contact_name" class="p-error">{{ errors.emergency_contact_name }}</small>
          </div>

          <div class="form-field">
            <label for="emergency_contact_phone" >Emergency Contact Phone</label>
            <InputText
              id="emergency_contact_phone"
              v-model="formData.emergency_contact_phone"
              :class="{ 'p-invalid': errors.emergency_contact_phone }"
              placeholder="Enter emergency contact phone"
            />
            <small v-if="errors.emergency_contact_phone" class="p-error">{{ errors.emergency_contact_phone }}</small>
          </div>

          <div class="form-field">
            <label for="emergency_contact_relationship" >Emergency Contact Relationship</label>
            <InputText
              id="emergency_contact_relationship"
              v-model="formData.emergency_contact_relationship"
              :class="{ 'p-invalid': errors.emergency_contact_relationship }"
              placeholder="Enter emergency contact relationship"
            />
            <small v-if="errors.emergency_contact_relationship" class="p-error">{{ errors.emergency_contact_relationship }}</small>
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
import { usePersons } from '../../composables/usePersons';
import type { CreatePersonRequest, UpdatePersonRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = usePersons();

const isEditMode = computed(() => !!route.params.id);
const personId = computed(() => route.params.id as string);

// Get household_id from query params if provided (e.g., when adding from household detail)
const householdId = computed(() => route.query.household_id as string | undefined);

const formData = reactive<CreatePersonRequest>({
  household_id: null,
  first_name: '',
  middle_name: '',
  last_name: '',
  suffix: '',
  date_of_birth: new Date(),
  age: 0,
  ssn: '',
  gender: null,
  race: null,
  ethnicity: null,
  relationship_to_head: 'head_of_household',
  roles: null,
  primary_language: 'english',
  disabled: false,
  disability_type: null,
  foster_child: false,
  homeless: false,
  veteran: false,
  email: '',
  phone: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  emergency_contact_relationship: ''
});

const errors = reactive<Record<string, string>>({});

const genderOptions = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Non-binary', value: 'non_binary' },
  { label: 'Prefer not to say', value: 'prefer_not_to_say' },
];
const ethnicityOptions = [
  { label: 'Hispanic/Latino', value: 'hispanic_latino' },
  { label: 'Not Hispanic/Latino', value: 'not_hispanic_latino' },
];
const relationship_to_headOptions = [
  { label: 'Head of Household', value: 'head_of_household' },
  { label: 'Spouse', value: 'spouse' },
  { label: 'Partner', value: 'partner' },
  { label: 'Child', value: 'child' },
  { label: 'Parent', value: 'parent' },
  { label: 'Grandparent', value: 'grandparent' },
  { label: 'Grandchild', value: 'grandchild' },
  { label: 'Sibling', value: 'sibling' },
  { label: 'Other Relative', value: 'other_relative' },
  { label: 'Unrelated', value: 'unrelated' },
];
const primary_languageOptions = [
  { label: 'English', value: 'english' },
  { label: 'Spanish', value: 'spanish' },
  { label: 'Other', value: 'other' },
];

const loadPerson = async () => {
  if (isEditMode.value) {
    const person = await fetchOne(personId.value);
    Object.assign(formData, person);
  } else if (householdId.value) {
    // Set household_id from query params when creating new person from household
    formData.household_id = householdId.value;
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
      date_of_birth: formatDate(formData.date_of_birth),
    };

    if (isEditMode.value) {
      // Filter out system-generated fields before updating
      // Keep version field explicitly for optimistic locking
      const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at', 'state']);
      const USER_EDITABLE_SYSTEM_FIELDS = new Set(['version']);

      const updateData: UpdatePersonRequest = {};
      Object.keys(submitData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdatePersonRequest] = (submitData as any)[key];
        }
      });
      await update(personId.value, updateData);
    } else {
      await create(submitData);
    }

    // Redirect back to household if we came from there
    if (householdId.value) {
      router.push(`/households/${householdId.value}`);
    } else {
      router.push('/people');
    }
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadPerson();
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