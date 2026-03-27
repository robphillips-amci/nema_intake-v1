<template>
  <div class="step-content">
    <DemoFillButton step="contact" @fill="fillDemoData" />

    <div class="step-header">
      <h2>Contact Information</h2>
      <p class="step-description">
        Please provide your contact details so we can reach you about your application.
      </p>
    </div>

    <form class="form-grid" @submit.prevent="$emit('next')">
      <div class="form-field">
        <label for="first_name" class="required">First Name</label>
        <InputText
          id="first_name"
          :modelValue="formData.first_name"
          @update:modelValue="update('first_name', $event)"
          :class="{ 'p-invalid': errors.first_name }"
          placeholder="Enter your first name"
        />
        <small v-if="errors.first_name" class="p-error">{{ errors.first_name }}</small>
      </div>

      <div class="form-field">
        <label for="last_name" class="required">Last Name</label>
        <InputText
          id="last_name"
          :modelValue="formData.last_name"
          @update:modelValue="update('last_name', $event)"
          :class="{ 'p-invalid': errors.last_name }"
          placeholder="Enter your last name"
        />
        <small v-if="errors.last_name" class="p-error">{{ errors.last_name }}</small>
      </div>

      <div class="form-field">
        <label for="phone_number" class="required">Phone Number</label>
        <InputText
          id="phone_number"
          :modelValue="formData.phone_number"
          @update:modelValue="update('phone_number', $event)"
          :class="{ 'p-invalid': errors.phone_number }"
          placeholder="(555) 555-5555"
        />
        <small v-if="errors.phone_number" class="p-error">{{ errors.phone_number }}</small>
      </div>

      <div class="form-field">
        <label for="email">Email Address</label>
        <InputText
          id="email"
          type="email"
          :modelValue="formData.email"
          @update:modelValue="update('email', $event)"
          placeholder="your@email.com"
        />
        <small class="field-hint">Optional - for email updates</small>
      </div>

      <div class="form-field">
        <label for="preferred_contact">Preferred Contact Method</label>
        <Select
          id="preferred_contact"
          :modelValue="formData.preferred_contact_method"
          @update:modelValue="update('preferred_contact_method', $event)"
          :options="contactMethods"
          optionLabel="label"
          optionValue="value"
          placeholder="Select contact method"
        />
      </div>

      <div class="form-field">
        <label for="language">Language Preference</label>
        <Select
          id="language"
          :modelValue="formData.language_preference"
          @update:modelValue="update('language_preference', $event)"
          :options="languages"
          optionLabel="label"
          optionValue="value"
          placeholder="Select language"
        />
      </div>

      <div class="form-actions full-width">
        <span></span>
        <Button type="submit" label="Continue" icon="pi pi-arrow-right" iconPos="right" />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';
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

const contactMethods = [
  { label: 'Phone Call', value: 'phone' },
  { label: 'Text Message', value: 'text' },
  { label: 'Email', value: 'email' },
];

const languages = [
  { label: 'English', value: 'english' },
  { label: 'Spanish', value: 'spanish' },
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
