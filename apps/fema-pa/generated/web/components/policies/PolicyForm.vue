<!-- Generated: components/policies/PolicyForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Policy' : 'Create Policy' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="policy_type" class="required">Policy Type</label>
            <Select
              id="policy_type"
              v-model="formData.policy_type"
              :options="policy_typeOptions"
              :class="{ 'p-invalid': errors.policy_type }"
              placeholder="Select policy type"
            />
            <small v-if="errors.policy_type" class="p-error">{{ errors.policy_type }}</small>
          </div>

          <div class="form-field">
            <label for="policy_name" class="required">Policy Name</label>
            <InputText
              id="policy_name"
              v-model="formData.policy_name"
              :class="{ 'p-invalid': errors.policy_name }"
              placeholder="Policy name or title"
            />
            <small v-if="errors.policy_name" class="p-error">{{ errors.policy_name }}</small>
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
            <label for="policy_document" class="required">Policy Document</label>
            <InputText
              id="policy_document"
              v-model="formData.policy_document"
              :class="{ 'p-invalid': errors.policy_document }"
              placeholder="File reference to uploaded policy document (PDF/DOCX)"
            />
            <small v-if="errors.policy_document" class="p-error">{{ errors.policy_document }}</small>
          </div>

          <div class="form-field">
            <label for="overtime_trigger_daily" >Overtime Trigger Daily</label>
            <InputText
              id="overtime_trigger_daily"
              v-model="formData.overtime_trigger_daily"
              :class="{ 'p-invalid': errors.overtime_trigger_daily }"
              placeholder="Hours per day before overtime applies (for pay policies)"
            />
            <small v-if="errors.overtime_trigger_daily" class="p-error">{{ errors.overtime_trigger_daily }}</small>
          </div>

          <div class="form-field">
            <label for="overtime_trigger_weekly" >Overtime Trigger Weekly</label>
            <InputText
              id="overtime_trigger_weekly"
              v-model="formData.overtime_trigger_weekly"
              :class="{ 'p-invalid': errors.overtime_trigger_weekly }"
              placeholder="Hours per week before overtime applies (for pay policies)"
            />
            <small v-if="errors.overtime_trigger_weekly" class="p-error">{{ errors.overtime_trigger_weekly }}</small>
          </div>

          <div class="form-field">
            <label for="hazard_pay_criteria" >Hazard Pay Criteria</label>
            <Textarea
              id="hazard_pay_criteria"
              v-model="formData.hazard_pay_criteria"
              rows="5"
              :class="{ 'p-invalid': errors.hazard_pay_criteria }"
              placeholder="Non-discretionary criteria for hazard pay activation"
            />
            <small v-if="errors.hazard_pay_criteria" class="p-error">{{ errors.hazard_pay_criteria }}</small>
          </div>

          <div class="form-field">
            <label for="callback_pay_criteria" >Callback Pay Criteria</label>
            <Textarea
              id="callback_pay_criteria"
              v-model="formData.callback_pay_criteria"
              rows="5"
              :class="{ 'p-invalid': errors.callback_pay_criteria }"
              placeholder="Non-discretionary criteria for callback pay"
            />
            <small v-if="errors.callback_pay_criteria" class="p-error">{{ errors.callback_pay_criteria }}</small>
          </div>

          <div class="form-field">
            <label for="micropurchase_threshold" >Micropurchase Threshold</label>
            <InputText
              id="micropurchase_threshold"
              v-model="formData.micropurchase_threshold"
              :class="{ 'p-invalid': errors.micropurchase_threshold }"
              placeholder="Micro-purchase threshold - must be ≤ $50,000 (federal maximum)"
            />
            <small v-if="errors.micropurchase_threshold" class="p-error">{{ errors.micropurchase_threshold }}</small>
          </div>

          <div class="form-field">
            <label for="simplified_acquisition_threshold" >Simplified Acquisition Threshold</label>
            <InputText
              id="simplified_acquisition_threshold"
              v-model="formData.simplified_acquisition_threshold"
              :class="{ 'p-invalid': errors.simplified_acquisition_threshold }"
              placeholder="Simplified acquisition threshold - must be ≤ $350,000 (federal maximum)"
            />
            <small v-if="errors.simplified_acquisition_threshold" class="p-error">{{ errors.simplified_acquisition_threshold }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_contingency_clause"
                v-model="formData.has_contingency_clause"
                :binary="true"
              />
              <label for="has_contingency_clause">Has Contingency Clause</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="uniformly_applied"
                v-model="formData.uniformly_applied"
                :binary="true"
              />
              <label for="uniformly_applied">Uniformly Applied</label>
            </div>
          </div>

          <div class="form-field">
            <label for="ai_validation_results" >Ai Validation Results</label>
            <InputText
              id="ai_validation_results"
              v-model="formData.ai_validation_results"
              :class="{ 'p-invalid': errors.ai_validation_results }"
              placeholder="AI-parsed policy compliance check results"
            />
            <small v-if="errors.ai_validation_results" class="p-error">{{ errors.ai_validation_results }}</small>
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
import { usePolicys } from '../../composables/usePolicys';
import type { CreatePolicyRequest, UpdatePolicyRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = usePolicys();

const isEditMode = computed(() => !!route.params.id);
const policyId = computed(() => route.params.id as string);

const formData = reactive<CreatePolicyRequest>({
  policy_type: null,
  policy_name: '',
  effective_date: new Date(),
  policy_document: '',
  overtime_trigger_daily: null,
  overtime_trigger_weekly: null,
  hazard_pay_criteria: '',
  callback_pay_criteria: '',
  micropurchase_threshold: null,
  simplified_acquisition_threshold: null,
  has_contingency_clause: false,
  uniformly_applied: false,
  ai_validation_results: null
});

const errors = reactive<Record<string, string>>({});

const policy_typeOptions = ['pay', 'procurement', 'travel', 'mutual_aid'];

const loadPolicy = async () => {
  if (isEditMode.value) {
    const policy = await fetchOne(policyId.value);
    Object.assign(formData, policy);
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

      const updateData: UpdatePolicyRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdatePolicyRequest] = (formData as any)[key];
        }
      });
      await update(policyId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/policies');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadPolicy();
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