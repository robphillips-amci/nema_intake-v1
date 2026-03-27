<!-- Generated: components/referrals/ReferralForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Referral' : 'Create Referral' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="referral_number" class="required">Referral Number</label>
            <InputText
              id="referral_number"
              v-model="formData.referral_number"
              :class="{ 'p-invalid': errors.referral_number }"
              placeholder="Enter referral number"
            />
            <small v-if="errors.referral_number" class="p-error">{{ errors.referral_number }}</small>
          </div>

          <div class="form-field">
            <label for="referral_date" class="required">Referral Date</label>
            <Calendar
              id="referral_date"
              v-model="formData.referral_date"
              
              :class="{ 'p-invalid': errors.referral_date }"
              placeholder="Select referral date"
            />
            <small v-if="errors.referral_date" class="p-error">{{ errors.referral_date }}</small>
          </div>

          <div class="form-field">
            <label for="referred_to_organization" class="required">Referred To Organization</label>
            <InputText
              id="referred_to_organization"
              v-model="formData.referred_to_organization"
              :class="{ 'p-invalid': errors.referred_to_organization }"
              placeholder="Name of external agency"
            />
            <small v-if="errors.referred_to_organization" class="p-error">{{ errors.referred_to_organization }}</small>
          </div>

          <div class="form-field">
            <label for="organization_contact_name" >Organization Contact Name</label>
            <InputText
              id="organization_contact_name"
              v-model="formData.organization_contact_name"
              :class="{ 'p-invalid': errors.organization_contact_name }"
              placeholder="Enter organization contact name"
            />
            <small v-if="errors.organization_contact_name" class="p-error">{{ errors.organization_contact_name }}</small>
          </div>

          <div class="form-field">
            <label for="organization_phone" >Organization Phone</label>
            <InputText
              id="organization_phone"
              v-model="formData.organization_phone"
              :class="{ 'p-invalid': errors.organization_phone }"
              placeholder="Enter organization phone"
            />
            <small v-if="errors.organization_phone" class="p-error">{{ errors.organization_phone }}</small>
          </div>

          <div class="form-field">
            <label for="organization_email" >Organization Email</label>
            <InputText
              id="organization_email"
              v-model="formData.organization_email"
              :class="{ 'p-invalid': errors.organization_email }"
              placeholder="Enter organization email"
            />
            <small v-if="errors.organization_email" class="p-error">{{ errors.organization_email }}</small>
          </div>

          <div class="form-field">
            <label for="service_needed" class="required">Service Needed</label>
            <InputText
              id="service_needed"
              v-model="formData.service_needed"
              :class="{ 'p-invalid': errors.service_needed }"
              placeholder="What service family needs from this organization"
            />
            <small v-if="errors.service_needed" class="p-error">{{ errors.service_needed }}</small>
          </div>

          <div class="form-field">
            <label for="service_category" class="required">Service Category</label>
            <Select
              id="service_category"
              v-model="formData.service_category"
              :options="service_categoryOptions"
              :class="{ 'p-invalid': errors.service_category }"
              placeholder="Select service category"
            />
            <small v-if="errors.service_category" class="p-error">{{ errors.service_category }}</small>
          </div>

          <div class="form-field">
            <label for="urgency" class="required">Urgency</label>
            <Select
              id="urgency"
              v-model="formData.urgency"
              :options="urgencyOptions"
              :class="{ 'p-invalid': errors.urgency }"
              placeholder="Select urgency"
            />
            <small v-if="errors.urgency" class="p-error">{{ errors.urgency }}</small>
          </div>

          <div class="form-field">
            <label for="referral_method" class="required">Referral Method</label>
            <Select
              id="referral_method"
              v-model="formData.referral_method"
              :options="referral_methodOptions"
              :class="{ 'p-invalid': errors.referral_method }"
              placeholder="Select referral method"
            />
            <small v-if="errors.referral_method" class="p-error">{{ errors.referral_method }}</small>
          </div>

          <div class="form-field">
            <label for="information_shared" >Information Shared</label>
            <Textarea
              id="information_shared"
              v-model="formData.information_shared"
              rows="5"
              :class="{ 'p-invalid': errors.information_shared }"
              placeholder="What information was shared with partner organization (with consent)"
            />
            <small v-if="errors.information_shared" class="p-error">{{ errors.information_shared }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="consent_obtained"
                v-model="formData.consent_obtained"
                :binary="true"
              />
              <label for="consent_obtained">Consent Obtained</label>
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
              :class="{ 'p-invalid': errors.status }"
              placeholder="Select status"
            />
            <small v-if="errors.status" class="p-error">{{ errors.status }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="family_followed_up"
                v-model="formData.family_followed_up"
                :binary="true"
              />
              <label for="family_followed_up">Family Followed Up</label>
            </div>
          </div>

          <div class="form-field">
            <label for="appointment_date" >Appointment Date</label>
            <Calendar
              id="appointment_date"
              v-model="formData.appointment_date"
              
              :class="{ 'p-invalid': errors.appointment_date }"
              placeholder="Select appointment date"
            />
            <small v-if="errors.appointment_date" class="p-error">{{ errors.appointment_date }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="services_received"
                v-model="formData.services_received"
                :binary="true"
              />
              <label for="services_received">Services Received</label>
            </div>
          </div>

          <div class="form-field">
            <label for="outcome" >Outcome</label>
            <Textarea
              id="outcome"
              v-model="formData.outcome"
              rows="5"
              :class="{ 'p-invalid': errors.outcome }"
              placeholder="What happened as a result of referral"
            />
            <small v-if="errors.outcome" class="p-error">{{ errors.outcome }}</small>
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
import { useReferrals } from '../../composables/useReferrals';
import type { CreateReferralRequest, UpdateReferralRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useReferrals();

const isEditMode = computed(() => !!route.params.id);
const referralId = computed(() => route.params.id as string);

const formData = reactive<CreateReferralRequest>({
  referral_number: '',
  referral_date: new Date(),
  referred_to_organization: '',
  organization_contact_name: '',
  organization_phone: '',
  organization_email: '',
  service_needed: '',
  service_category: null,
  urgency: null,
  referral_method: null,
  information_shared: '',
  consent_obtained: false,
  consent_date: new Date(),
  status: null,
  family_followed_up: false,
  appointment_date: new Date(),
  services_received: false,
  outcome: '',
  follow_up_date: new Date(),
  notes: ''
});

const errors = reactive<Record<string, string>>({});

const service_categoryOptions = ['mental_health', 'domestic_violence', 'substance_abuse', 'legal_aid', 'healthcare', 'food_pantry', 'clothing', 'job_training', 'housing', 'utility_assistance', 'transportation', 'disability_services', 'other'];
const urgencyOptions = ['routine', 'soon', 'urgent', 'emergency'];
const referral_methodOptions = ['phone_call', 'email', 'fax', 'warm_handoff', 'letter', 'online_form'];
const statusOptions = ['pending', 'contacted_agency', 'family_contacted_agency', 'appointment_scheduled', 'services_received', 'declined_by_family', 'agency_unable_to_serve', 'no_follow_up'];

const loadReferral = async () => {
  if (isEditMode.value) {
    const referral = await fetchOne(referralId.value);
    Object.assign(formData, referral);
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

      const updateData: UpdateReferralRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateReferralRequest] = (formData as any)[key];
        }
      });
      await update(referralId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/referrals');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadReferral();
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