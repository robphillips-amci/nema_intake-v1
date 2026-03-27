<template>
  <div class="step-content">
    <DemoFillButton step="damage" @fill="fillDemoData" />

    <div class="step-header">
      <h2>Damage Assessment</h2>
      <p class="step-description">
        Tell us about the damage to your home from the disaster.
      </p>
    </div>

    <form class="form-grid" @submit.prevent="$emit('next')">
      <div class="form-field full-width">
        <label class="required">Damage Level</label>
        <div class="damage-options">
          <div
            v-for="option in damageOptions"
            :key="option.value"
            class="damage-option"
            :class="{ selected: formData.damage_level === option.value }"
            @click="update('damage_level', option.value)"
          >
            <div class="damage-icon">
              <i :class="option.icon"></i>
            </div>
            <div class="damage-info">
              <strong>{{ option.label }}</strong>
              <p>{{ option.description }}</p>
            </div>
          </div>
        </div>
        <small v-if="errors.damage_level" class="p-error">{{ errors.damage_level }}</small>
      </div>

      <div class="form-field">
        <label for="home_habitable">Is your home currently livable?</label>
        <div class="radio-group">
          <div class="radio-option">
            <input
              type="radio"
              id="habitable_yes"
              name="home_habitable"
              :checked="formData.home_habitable === true"
              @change="update('home_habitable', true)"
            />
            <label for="habitable_yes">Yes, I can live there</label>
          </div>
          <div class="radio-option">
            <input
              type="radio"
              id="habitable_no"
              name="home_habitable"
              :checked="formData.home_habitable === false"
              @change="update('home_habitable', false)"
            />
            <label for="habitable_no">No, it's not safe to live there</label>
          </div>
        </div>
      </div>

      <div class="form-field">
        <label for="is_displaced">Are you currently displaced?</label>
        <div class="radio-group">
          <div class="radio-option">
            <input
              type="radio"
              id="displaced_yes"
              name="is_displaced"
              :checked="formData.is_displaced === true"
              @change="update('is_displaced', true)"
            />
            <label for="displaced_yes">Yes, I'm staying elsewhere</label>
          </div>
          <div class="radio-option">
            <input
              type="radio"
              id="displaced_no"
              name="is_displaced"
              :checked="formData.is_displaced === false"
              @change="update('is_displaced', false)"
            />
            <label for="displaced_no">No, I'm still in my home</label>
          </div>
        </div>
      </div>

      <div class="form-field full-width">
        <label for="damage_description">Describe the damage (optional)</label>
        <Textarea
          id="damage_description"
          :modelValue="formData.damage_description"
          @update:modelValue="update('damage_description', $event)"
          rows="4"
          placeholder="Describe any damage to your home, belongings, or property..."
        />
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
import Textarea from 'primevue/textarea';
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

const damageOptions = [
  {
    value: 'none',
    label: 'No Damage',
    description: 'No visible damage to the structure',
    icon: 'pi pi-check-circle',
  },
  {
    value: 'minor',
    label: 'Minor Damage',
    description: 'Cosmetic damage, broken windows, minor repairs needed',
    icon: 'pi pi-exclamation-circle',
  },
  {
    value: 'major',
    label: 'Major Damage',
    description: 'Significant structural damage, roof damage, flooding',
    icon: 'pi pi-exclamation-triangle',
  },
  {
    value: 'destroyed',
    label: 'Destroyed',
    description: 'Home is uninhabitable or completely destroyed',
    icon: 'pi pi-times-circle',
  },
];

const update = (field: string, value: any) => {
  emit('update', { [field]: value });
};
</script>

<style scoped>
.step-content {
  max-width: 700px;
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

.damage-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.damage-option {
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.damage-option:hover {
  border-color: #1e3a5f;
  background: #f8fafc;
}

.damage-option.selected {
  border-color: #1e3a5f;
  background: #eff6ff;
}

.damage-icon {
  font-size: 1.5rem;
  color: #64748b;
}

.damage-option.selected .damage-icon {
  color: #1e3a5f;
}

.damage-info strong {
  display: block;
  margin-bottom: 0.25rem;
  color: #1e293b;
}

.damage-info p {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.radio-option label {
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

  .damage-options {
    grid-template-columns: 1fr;
  }
}
</style>
