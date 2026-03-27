<!-- Generated: components/survivors/SurvivorForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Survivor' : 'Create Survivor' }}</h2>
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
              placeholder="The disaster this survivor is affected by"
            />
            <small v-if="errors.disaster_event_id" class="p-error">{{ errors.disaster_event_id }}</small>
          </div>

          <div class="form-field">
            <label for="survivor_household_id" >Survivor Household Id</label>
            <InputText
              id="survivor_household_id"
              v-model="formData.survivor_household_id"
              :class="{ 'p-invalid': errors.survivor_household_id }"
              placeholder="The household this survivor belongs to"
            />
            <small v-if="errors.survivor_household_id" class="p-error">{{ errors.survivor_household_id }}</small>
          </div>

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
            <label for="ssn_last4" >Ssn Last4</label>
            <InputText
              id="ssn_last4"
              v-model="formData.ssn_last4"
              :class="{ 'p-invalid': errors.ssn_last4 }"
              placeholder="Last 4 digits of SSN for DOB tracking (encrypted)"
            />
            <small v-if="errors.ssn_last4" class="p-error">{{ errors.ssn_last4 }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_full_ssn"
                v-model="formData.has_full_ssn"
                :binary="true"
              />
              <label for="has_full_ssn">Has Full Ssn</label>
            </div>
          </div>

          <div class="form-field">
            <label for="citizenship_status" >Citizenship Status</label>
            <Select
              id="citizenship_status"
              v-model="formData.citizenship_status"
              :options="citizenship_statusOptions"
              :class="{ 'p-invalid': errors.citizenship_status }"
              placeholder="Select citizenship status"
            />
            <small v-if="errors.citizenship_status" class="p-error">{{ errors.citizenship_status }}</small>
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
            <label for="preferred_contact" class="required">Preferred Contact</label>
            <Select
              id="preferred_contact"
              v-model="formData.preferred_contact"
              :options="preferred_contactOptions"
              :class="{ 'p-invalid': errors.preferred_contact }"
              placeholder="Select preferred contact"
            />
            <small v-if="errors.preferred_contact" class="p-error">{{ errors.preferred_contact }}</small>
          </div>

          <div class="form-field">
            <label for="preferred_language" class="required">Preferred Language</label>
            <Select
              id="preferred_language"
              v-model="formData.preferred_language"
              :options="preferred_languageOptions"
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
              placeholder="Enter other language"
            />
            <small v-if="errors.other_language" class="p-error">{{ errors.other_language }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_head_of_household"
                v-model="formData.is_head_of_household"
                :binary="true"
              />
              <label for="is_head_of_household">Is Head Of Household</label>
            </div>
          </div>

          <div class="form-field">
            <label for="relationship_to_head" >Relationship To Head</label>
            <Select
              id="relationship_to_head"
              v-model="formData.relationship_to_head"
              :options="relationship_to_headOptions"
              :class="{ 'p-invalid': errors.relationship_to_head }"
              placeholder="Select relationship to head"
            />
            <small v-if="errors.relationship_to_head" class="p-error">{{ errors.relationship_to_head }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_disability"
                v-model="formData.has_disability"
                :binary="true"
              />
              <label for="has_disability">Has Disability</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="requires_accessibility"
                v-model="formData.requires_accessibility"
                :binary="true"
              />
              <label for="requires_accessibility">Requires Accessibility</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_veteran"
                v-model="formData.is_veteran"
                :binary="true"
              />
              <label for="is_veteran">Is Veteran</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_active_military"
                v-model="formData.is_active_military"
                :binary="true"
              />
              <label for="is_active_military">Is Active Military</label>
            </div>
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
import { useSurvivors } from '../../composables/useSurvivors';
import type { CreateSurvivorRequest, UpdateSurvivorRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useSurvivors();

const isEditMode = computed(() => !!route.params.id);
const survivorId = computed(() => route.params.id as string);

const formData = reactive<CreateSurvivorRequest>({
  disaster_event_id: null,
  survivor_household_id: null,
  first_name: '',
  middle_name: '',
  last_name: '',
  date_of_birth: new Date(),
  ssn_last4: '',
  has_full_ssn: false,
  citizenship_status: null,
  phone_primary: '',
  phone_secondary: '',
  email: '',
  preferred_contact: null,
  preferred_language: null,
  other_language: '',
  is_head_of_household: false,
  relationship_to_head: null,
  has_disability: false,
  requires_accessibility: false,
  is_veteran: false,
  is_active_military: false
});

const errors = reactive<Record<string, string>>({});

const citizenship_statusOptions = ['us_citizen', 'permanent_resident', 'qualified_alien', 'other', 'decline_to_answer'];
const preferred_contactOptions = ['phone', 'text', 'email'];
const preferred_languageOptions = ['english', 'spanish', 'other'];
const relationship_to_headOptions = ['self', 'spouse', 'child', 'parent', 'grandparent', 'sibling', 'other'];

const loadSurvivor = async () => {
  if (isEditMode.value) {
    const survivor = await fetchOne(survivorId.value);
    Object.assign(formData, survivor);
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

      const updateData: UpdateSurvivorRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateSurvivorRequest] = (formData as any)[key];
        }
      });
      await update(survivorId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/survivors');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadSurvivor();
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