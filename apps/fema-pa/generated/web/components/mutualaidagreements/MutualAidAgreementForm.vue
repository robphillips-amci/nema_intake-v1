<!-- Generated: components/mutualaidagreements/MutualAidAgreementForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit MutualAidAgreement' : 'Create MutualAidAgreement' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="agreement_type" class="required">Agreement Type</label>
            <Select
              id="agreement_type"
              v-model="formData.agreement_type"
              :options="agreement_typeOptions"
              :class="{ 'p-invalid': errors.agreement_type }"
              placeholder="Select agreement type"
            />
            <small v-if="errors.agreement_type" class="p-error">{{ errors.agreement_type }}</small>
          </div>

          <div class="form-field">
            <label for="agreement_name" class="required">Agreement Name</label>
            <InputText
              id="agreement_name"
              v-model="formData.agreement_name"
              :class="{ 'p-invalid': errors.agreement_name }"
              placeholder="Agreement name or title"
            />
            <small v-if="errors.agreement_name" class="p-error">{{ errors.agreement_name }}</small>
          </div>

          <div class="form-field">
            <label for="parties" class="required">Parties</label>
            <InputText
              id="parties"
              v-model="formData.parties"
              :class="{ 'p-invalid': errors.parties }"
              placeholder="Jurisdictions or entities that are parties to the agreement"
            />
            <small v-if="errors.parties" class="p-error">{{ errors.parties }}</small>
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
            <label for="agreement_document" class="required">Agreement Document</label>
            <InputText
              id="agreement_document"
              v-model="formData.agreement_document"
              :class="{ 'p-invalid': errors.agreement_document }"
              placeholder="File reference to executed agreement document"
            />
            <small v-if="errors.agreement_document" class="p-error">{{ errors.agreement_document }}</small>
          </div>

          <div class="form-field">
            <label for="cost_reimbursement_terms" >Cost Reimbursement Terms</label>
            <Textarea
              id="cost_reimbursement_terms"
              v-model="formData.cost_reimbursement_terms"
              rows="5"
              :class="{ 'p-invalid': errors.cost_reimbursement_terms }"
              placeholder="Cost reimbursement terms from agreement"
            />
            <small v-if="errors.cost_reimbursement_terms" class="p-error">{{ errors.cost_reimbursement_terms }}</small>
          </div>

          <div class="form-field">
            <label for="resource_types_covered" >Resource Types Covered</label>
            <InputText
              id="resource_types_covered"
              v-model="formData.resource_types_covered"
              :class="{ 'p-invalid': errors.resource_types_covered }"
              placeholder="NIMS resource type IDs covered by agreement"
            />
            <small v-if="errors.resource_types_covered" class="p-error">{{ errors.resource_types_covered }}</small>
          </div>

          <div class="form-field">
            <label for="notification_requirements" >Notification Requirements</label>
            <Textarea
              id="notification_requirements"
              v-model="formData.notification_requirements"
              rows="5"
              :class="{ 'p-invalid': errors.notification_requirements }"
              placeholder="Notification requirements for activation"
            />
            <small v-if="errors.notification_requirements" class="p-error">{{ errors.notification_requirements }}</small>
          </div>

          <div class="form-field">
            <label for="insurance_liability_terms" >Insurance Liability Terms</label>
            <Textarea
              id="insurance_liability_terms"
              v-model="formData.insurance_liability_terms"
              rows="5"
              :class="{ 'p-invalid': errors.insurance_liability_terms }"
              placeholder="Insurance and liability provisions"
            />
            <small v-if="errors.insurance_liability_terms" class="p-error">{{ errors.insurance_liability_terms }}</small>
          </div>

          <div class="form-field">
            <label for="primary_contact_name" class="required">Primary Contact Name</label>
            <InputText
              id="primary_contact_name"
              v-model="formData.primary_contact_name"
              :class="{ 'p-invalid': errors.primary_contact_name }"
              placeholder="Primary contact person"
            />
            <small v-if="errors.primary_contact_name" class="p-error">{{ errors.primary_contact_name }}</small>
          </div>

          <div class="form-field">
            <label for="primary_contact_email" class="required">Primary Contact Email</label>
            <InputText
              id="primary_contact_email"
              v-model="formData.primary_contact_email"
              :class="{ 'p-invalid': errors.primary_contact_email }"
              placeholder="Primary contact email"
            />
            <small v-if="errors.primary_contact_email" class="p-error">{{ errors.primary_contact_email }}</small>
          </div>

          <div class="form-field">
            <label for="primary_contact_phone" class="required">Primary Contact Phone</label>
            <InputText
              id="primary_contact_phone"
              v-model="formData.primary_contact_phone"
              :class="{ 'p-invalid': errors.primary_contact_phone }"
              placeholder="Primary contact phone number"
            />
            <small v-if="errors.primary_contact_phone" class="p-error">{{ errors.primary_contact_phone }}</small>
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
import { useMutualAidAgreements } from '../../composables/useMutualAidAgreements';
import type { CreateMutualAidAgreementRequest, UpdateMutualAidAgreementRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useMutualAidAgreements();

const isEditMode = computed(() => !!route.params.id);
const mutualaidagreementId = computed(() => route.params.id as string);

const formData = reactive<CreateMutualAidAgreementRequest>({
  agreement_type: null,
  agreement_name: '',
  parties: null,
  effective_date: new Date(),
  expiration_date: new Date(),
  agreement_document: '',
  cost_reimbursement_terms: '',
  resource_types_covered: null,
  notification_requirements: '',
  insurance_liability_terms: '',
  primary_contact_name: '',
  primary_contact_email: '',
  primary_contact_phone: ''
});

const errors = reactive<Record<string, string>>({});

const agreement_typeOptions = ['emac', 'state_compact', 'regional', 'local'];

const loadMutualAidAgreement = async () => {
  if (isEditMode.value) {
    const mutualaidagreement = await fetchOne(mutualaidagreementId.value);
    Object.assign(formData, mutualaidagreement);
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

      const updateData: UpdateMutualAidAgreementRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateMutualAidAgreementRequest] = (formData as any)[key];
        }
      });
      await update(mutualaidagreementId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/mutualaidagreements');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadMutualAidAgreement();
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