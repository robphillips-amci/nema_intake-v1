<!-- Generated: components/costlineitems/CostLineItemForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit CostLineItem' : 'Create CostLineItem' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="project_worksheet_id" class="required">Project Worksheet Id</label>
            <InputText
              id="project_worksheet_id"
              v-model="formData.project_worksheet_id"
              :class="{ 'p-invalid': errors.project_worksheet_id }"
              placeholder="Project Worksheet this cost belongs to"
            />
            <small v-if="errors.project_worksheet_id" class="p-error">{{ errors.project_worksheet_id }}</small>
          </div>

          <div class="form-field">
            <label for="cost_type" class="required">Cost Type</label>
            <Select
              id="cost_type"
              v-model="formData.cost_type"
              :options="cost_typeOptions"
              :class="{ 'p-invalid': errors.cost_type }"
              placeholder="Select cost type"
            />
            <small v-if="errors.cost_type" class="p-error">{{ errors.cost_type }}</small>
          </div>

          <div class="form-field">
            <label for="description" class="required">Description</label>
            <InputText
              id="description"
              v-model="formData.description"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Cost item description"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="quantity" class="required">Quantity</label>
            <InputText
              id="quantity"
              v-model="formData.quantity"
              :class="{ 'p-invalid': errors.quantity }"
              placeholder="Quantity of units"
            />
            <small v-if="errors.quantity" class="p-error">{{ errors.quantity }}</small>
          </div>

          <div class="form-field">
            <label for="unit" class="required">Unit</label>
            <InputText
              id="unit"
              v-model="formData.unit"
              :class="{ 'p-invalid': errors.unit }"
              placeholder="Unit of measure (hours, each, tons, cubic yards, etc.)"
            />
            <small v-if="errors.unit" class="p-error">{{ errors.unit }}</small>
          </div>

          <div class="form-field">
            <label for="unit_cost" class="required">Unit Cost</label>
            <InputText
              id="unit_cost"
              v-model="formData.unit_cost"
              :class="{ 'p-invalid': errors.unit_cost }"
              placeholder="Cost per unit (auto-populated for labor/equipment from Personnel/Equipment records)"
            />
            <small v-if="errors.unit_cost" class="p-error">{{ errors.unit_cost }}</small>
          </div>

          <div class="form-field">
            <label for="total_cost" >Total Cost</label>
            <InputText
              id="total_cost"
              v-model="formData.total_cost"
              :class="{ 'p-invalid': errors.total_cost }"
              placeholder="Total cost (quantity × unit_cost)"
            />
            <small v-if="errors.total_cost" class="p-error">{{ errors.total_cost }}</small>
          </div>

          <div class="form-field">
            <label for="personnel_id" >Personnel Id</label>
            <InputText
              id="personnel_id"
              v-model="formData.personnel_id"
              :class="{ 'p-invalid': errors.personnel_id }"
              placeholder="Personnel record (required if cost_type = labor)"
            />
            <small v-if="errors.personnel_id" class="p-error">{{ errors.personnel_id }}</small>
          </div>

          <div class="form-field">
            <label for="equipment_id" >Equipment Id</label>
            <InputText
              id="equipment_id"
              v-model="formData.equipment_id"
              :class="{ 'p-invalid': errors.equipment_id }"
              placeholder="Equipment record (required if cost_type = equipment)"
            />
            <small v-if="errors.equipment_id" class="p-error">{{ errors.equipment_id }}</small>
          </div>

          <div class="form-field">
            <label for="date_of_work" class="required">Date Of Work</label>
            <Calendar
              id="date_of_work"
              v-model="formData.date_of_work"
              
              :class="{ 'p-invalid': errors.date_of_work }"
              placeholder="Select date of work"
            />
            <small v-if="errors.date_of_work" class="p-error">{{ errors.date_of_work }}</small>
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
import { useCostLineItems } from '../../composables/useCostLineItems';
import type { CreateCostLineItemRequest, UpdateCostLineItemRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useCostLineItems();

const isEditMode = computed(() => !!route.params.id);
const costlineitemId = computed(() => route.params.id as string);

const formData = reactive<CreateCostLineItemRequest>({
  project_worksheet_id: null,
  cost_type: null,
  description: '',
  quantity: null,
  unit: '',
  unit_cost: null,
  total_cost: null,
  personnel_id: null,
  equipment_id: null,
  date_of_work: new Date()
});

const errors = reactive<Record<string, string>>({});

const cost_typeOptions = ['labor', 'equipment', 'materials', 'contract', 'other'];

const loadCostLineItem = async () => {
  if (isEditMode.value) {
    const costlineitem = await fetchOne(costlineitemId.value);
    Object.assign(formData, costlineitem);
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

      const updateData: UpdateCostLineItemRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateCostLineItemRequest] = (formData as any)[key];
        }
      });
      await update(costlineitemId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/costlineitems');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadCostLineItem();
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