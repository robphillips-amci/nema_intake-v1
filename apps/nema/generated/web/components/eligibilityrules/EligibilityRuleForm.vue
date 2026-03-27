<!-- Generated: components/eligibilityrules/EligibilityRuleForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit EligibilityRule' : 'Create EligibilityRule' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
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
            <label for="rule_code" class="required">Rule Code</label>
            <InputText
              id="rule_code"
              v-model="formData.rule_code"
              :class="{ 'p-invalid': errors.rule_code }"
              placeholder="Unique code within program (e.g., FEMA-COUNTY, FEMA-CITIZENSHIP)"
            />
            <small v-if="errors.rule_code" class="p-error">{{ errors.rule_code }}</small>
          </div>

          <div class="form-field">
            <label for="name" class="required">Name</label>
            <InputText
              id="name"
              v-model="formData.name"
              :class="{ 'p-invalid': errors.name }"
              placeholder="Human-readable rule name"
            />
            <small v-if="errors.name" class="p-error">{{ errors.name }}</small>
          </div>

          <div class="form-field">
            <label for="description" >Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Enter description"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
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
            <label for="field_path" class="required">Field Path</label>
            <InputText
              id="field_path"
              v-model="formData.field_path"
              :class="{ 'p-invalid': errors.field_path }"
              placeholder="Dot-notation path to field (e.g., household.damaged_address_county)"
            />
            <small v-if="errors.field_path" class="p-error">{{ errors.field_path }}</small>
          </div>

          <div class="form-field">
            <label for="operator" class="required">Operator</label>
            <InputText
              id="operator"
              v-model="formData.operator"
              :class="{ 'p-invalid': errors.operator }"
              placeholder="Comparison operator (equals, in, greater_than, fpl_percent_lte, in_declared_county, damage_level_gte, etc.)"
            />
            <small v-if="errors.operator" class="p-error">{{ errors.operator }}</small>
          </div>

          <div class="form-field">
            <label for="value" >Value</label>
            <InputText
              id="value"
              v-model="formData.value"
              :class="{ 'p-invalid': errors.value }"
              placeholder="Single comparison value"
            />
            <small v-if="errors.value" class="p-error">{{ errors.value }}</small>
          </div>

          <div class="form-field">
            <label for="value_min" >Value Min</label>
            <InputText
              id="value_min"
              v-model="formData.value_min"
              :class="{ 'p-invalid': errors.value_min }"
              placeholder="Minimum value for range operators"
            />
            <small v-if="errors.value_min" class="p-error">{{ errors.value_min }}</small>
          </div>

          <div class="form-field">
            <label for="value_max" >Value Max</label>
            <InputText
              id="value_max"
              v-model="formData.value_max"
              :class="{ 'p-invalid': errors.value_max }"
              placeholder="Maximum value for range operators"
            />
            <small v-if="errors.value_max" class="p-error">{{ errors.value_max }}</small>
          </div>

          <div class="form-field">
            <label for="values" >Values</label>
            <InputText
              id="values"
              v-model="formData.values"
              :class="{ 'p-invalid': errors.values }"
              placeholder="Array of values for 'in' operator"
            />
            <small v-if="errors.values" class="p-error">{{ errors.values }}</small>
          </div>

          <div class="form-field">
            <label for="rule_logic" class="required">Rule Logic</label>
            <InputText
              id="rule_logic"
              v-model="formData.rule_logic"
              :class="{ 'p-invalid': errors.rule_logic }"
              placeholder="must_pass, should_pass, bonus, or or_group_*"
            />
            <small v-if="errors.rule_logic" class="p-error">{{ errors.rule_logic }}</small>
          </div>

          <div class="form-field">
            <label for="priority_order" class="required">Priority Order</label>
            <InputNumber
              id="priority_order"
              v-model="formData.priority_order"
              :class="{ 'p-invalid': errors.priority_order }"
              placeholder="Order of evaluation (lower = earlier)"
            />
            <small v-if="errors.priority_order" class="p-error">{{ errors.priority_order }}</small>
          </div>

          <div class="form-field">
            <label for="failure_message" class="required">Failure Message</label>
            <InputText
              id="failure_message"
              v-model="formData.failure_message"
              :class="{ 'p-invalid': errors.failure_message }"
              placeholder="Message shown when rule fails"
            />
            <small v-if="errors.failure_message" class="p-error">{{ errors.failure_message }}</small>
          </div>

          <div class="form-field">
            <label for="success_message" class="required">Success Message</label>
            <InputText
              id="success_message"
              v-model="formData.success_message"
              :class="{ 'p-invalid': errors.success_message }"
              placeholder="Message shown when rule passes"
            />
            <small v-if="errors.success_message" class="p-error">{{ errors.success_message }}</small>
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
import { useEligibilityRules } from '../../composables/useEligibilityRules';
import type { CreateEligibilityRuleRequest, UpdateEligibilityRuleRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useEligibilityRules();

const isEditMode = computed(() => !!route.params.id);
const eligibilityruleId = computed(() => route.params.id as string);

const formData = reactive<CreateEligibilityRuleRequest>({
  program_id: null,
  rule_code: '',
  name: '',
  description: '',
  applies_to: null,
  field_path: '',
  operator: '',
  value: '',
  value_min: '',
  value_max: '',
  values: null,
  rule_logic: '',
  priority_order: 0,
  failure_message: '',
  success_message: '',
  is_active: false
});

const errors = reactive<Record<string, string>>({});

const applies_toOptions = ['household', 'individual', 'disaster'];

const loadEligibilityRule = async () => {
  if (isEditMode.value) {
    const eligibilityrule = await fetchOne(eligibilityruleId.value);
    Object.assign(formData, eligibilityrule);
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

      const updateData: UpdateEligibilityRuleRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateEligibilityRuleRequest] = (formData as any)[key];
        }
      });
      await update(eligibilityruleId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/eligibilityrules');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadEligibilityRule();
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