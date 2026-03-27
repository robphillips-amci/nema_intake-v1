<template>
  <div class="step-content">
    <DemoFillButton step="household" @fill="fillDemoData" />

    <div class="step-header">
      <h2>Household Information</h2>
      <p class="step-description">
        Tell us about your household and the damaged property address.
      </p>
    </div>

    <form class="form-grid" @submit.prevent="$emit('next')">
      <div class="form-field">
        <label for="household_size" class="required">Household Size</label>
        <InputNumber
          id="household_size"
          :modelValue="formData.household_size"
          @update:modelValue="update('household_size', $event)"
          :min="1"
          :max="20"
          showButtons
          :class="{ 'p-invalid': errors.household_size }"
        />
        <small class="field-hint">Number of people living in your household</small>
        <small v-if="errors.household_size" class="p-error">{{ errors.household_size }}</small>
      </div>

      <div class="form-field">
        <label for="owns_or_rents" class="required">Do you own or rent?</label>
        <Select
          id="owns_or_rents"
          :modelValue="formData.owns_or_rents"
          @update:modelValue="update('owns_or_rents', $event)"
          :options="ownershipOptions"
          optionLabel="label"
          optionValue="value"
        />
      </div>

      <div class="form-field full-width">
        <label for="damaged_address_street" class="required">Street Address</label>
        <InputText
          id="damaged_address_street"
          :modelValue="formData.damaged_address_street"
          @update:modelValue="update('damaged_address_street', $event)"
          :class="{ 'p-invalid': errors.damaged_address_street }"
          placeholder="123 Main Street"
        />
        <small v-if="errors.damaged_address_street" class="p-error">{{ errors.damaged_address_street }}</small>
      </div>

      <div class="form-field">
        <label for="damaged_address_city" class="required">City</label>
        <InputText
          id="damaged_address_city"
          :modelValue="formData.damaged_address_city"
          @update:modelValue="update('damaged_address_city', $event)"
          :class="{ 'p-invalid': errors.damaged_address_city }"
          placeholder="City"
        />
        <small v-if="errors.damaged_address_city" class="p-error">{{ errors.damaged_address_city }}</small>
      </div>

      <div class="form-field">
        <label for="damaged_address_county" class="required">County</label>
        <Select
          id="damaged_address_county"
          :modelValue="formData.damaged_address_county"
          @update:modelValue="update('damaged_address_county', $event)"
          :options="ncCounties"
          :class="{ 'p-invalid': errors.damaged_address_county }"
          placeholder="Select county"
          filter
          filterPlaceholder="Search counties..."
        />
        <small v-if="errors.damaged_address_county" class="p-error">{{ errors.damaged_address_county }}</small>
      </div>

      <div class="form-field">
        <label for="damaged_address_state">State</label>
        <InputText
          id="damaged_address_state"
          :modelValue="formData.damaged_address_state"
          disabled
        />
      </div>

      <div class="form-field">
        <label for="damaged_address_zip" class="required">ZIP Code</label>
        <InputText
          id="damaged_address_zip"
          :modelValue="formData.damaged_address_zip"
          @update:modelValue="update('damaged_address_zip', $event)"
          :class="{ 'p-invalid': errors.damaged_address_zip }"
          placeholder="28801"
          maxlength="10"
        />
        <small v-if="errors.damaged_address_zip" class="p-error">{{ errors.damaged_address_zip }}</small>
      </div>

      <div class="form-field">
        <div class="checkbox-field">
          <Checkbox
            id="is_primary_residence"
            :modelValue="formData.is_primary_residence"
            @update:modelValue="update('is_primary_residence', $event)"
            binary
          />
          <label for="is_primary_residence">This is my primary residence</label>
        </div>
      </div>

      <div class="form-actions full-width">
        <Button
          type="button"
          label="Back"
          icon="pi pi-arrow-left"
          severity="secondary"
          @click="$emit('back')"
        />
        <Button type="submit" label="Continue" icon="pi pi-arrow-right" iconPos="right" />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select';
import Checkbox from 'primevue/checkbox';
import Button from 'primevue/button';
import DemoFillButton from '../DemoFillButton.vue';

const props = defineProps<{
  formData: Record<string, any>;
  errors: Record<string, string>;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update', data: Record<string, any>): void;
  (e: 'next'): void;
  (e: 'back'): void;
}>();

const fillDemoData = (data: Record<string, any>) => {
  emit('update', data);
};

const ownershipOptions = [
  { label: 'Own', value: 'own' },
  { label: 'Rent', value: 'rent' },
  { label: 'Living with others', value: 'living_with_others' },
  { label: 'Homeless before disaster', value: 'homeless_before_disaster' },
];

// NC Counties - subset for disaster-declared areas
const ncCounties = [
  'Avery',
  'Buncombe',
  'Burke',
  'Caldwell',
  'Catawba',
  'Clay',
  'Cleveland',
  'Graham',
  'Haywood',
  'Henderson',
  'Jackson',
  'Macon',
  'Madison',
  'McDowell',
  'Mitchell',
  'Polk',
  'Rutherford',
  'Swain',
  'Transylvania',
  'Watauga',
  'Yancey',
];

const update = (field: string, value: any) => {
  emit('update', { [field]: value });
};
</script>

<style scoped>
.step-content {
  max-width: 600px;
  margin: 0 auto;
  position: relative;
}

.step-header {
  margin-bottom: 2rem;
  text-align: center;
}

.step-header h2 {
  margin: 0 0 0.5rem 0;
  color: #1e3a5f;
}

.step-description {
  color: #64748b;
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
  font-weight: 500;
  color: #334155;
}

.form-field label.required::after {
  content: ' *';
  color: #ef4444;
}

.field-hint {
  font-size: 0.875rem;
  color: #94a3b8;
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-field label {
  font-weight: normal;
  cursor: pointer;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
