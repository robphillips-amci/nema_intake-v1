<template>
  <div class="step-content">
    <DemoFillButton step="income" @fill="fillDemoData" />

    <div class="step-header">
      <h2>Income & Benefits</h2>
      <p class="step-description">
        This information helps determine which assistance programs you may qualify for.
        All information is kept confidential.
      </p>
    </div>

    <form class="form-grid" @submit.prevent="$emit('next')">
      <div class="form-field full-width">
        <label for="pre_disaster_annual_income">Annual Household Income (before disaster)</label>
        <InputNumber
          id="pre_disaster_annual_income"
          :modelValue="formData.pre_disaster_annual_income"
          @update:modelValue="update('pre_disaster_annual_income', $event)"
          mode="currency"
          currency="USD"
          locale="en-US"
          placeholder="$0.00"
        />
        <small class="field-hint">
          Approximate total income for all household members before the disaster
        </small>
      </div>

      <div class="form-field full-width">
        <label>Do you currently receive any of these benefits?</label>
        <div class="benefits-grid">
          <div class="checkbox-card" :class="{ selected: formData.receives_snap }">
            <Checkbox
              id="receives_snap"
              :modelValue="formData.receives_snap"
              @update:modelValue="update('receives_snap', $event)"
              binary
            />
            <label for="receives_snap">
              <strong>SNAP</strong>
              <span>Food Stamps / EBT</span>
            </label>
          </div>

          <div class="checkbox-card" :class="{ selected: formData.receives_tanf }">
            <Checkbox
              id="receives_tanf"
              :modelValue="formData.receives_tanf"
              @update:modelValue="update('receives_tanf', $event)"
              binary
            />
            <label for="receives_tanf">
              <strong>TANF</strong>
              <span>Temporary Assistance</span>
            </label>
          </div>

          <div class="checkbox-card" :class="{ selected: formData.receives_ssi }">
            <Checkbox
              id="receives_ssi"
              :modelValue="formData.receives_ssi"
              @update:modelValue="update('receives_ssi', $event)"
              binary
            />
            <label for="receives_ssi">
              <strong>SSI</strong>
              <span>Supplemental Security</span>
            </label>
          </div>
        </div>
        <small class="field-hint">
          Receiving these benefits may automatically qualify you for some programs
        </small>
      </div>

      <div class="section-divider full-width">
        <span>Insurance Information</span>
      </div>

      <div class="form-field">
        <div class="checkbox-field">
          <Checkbox
            id="has_homeowners_insurance"
            :modelValue="formData.has_homeowners_insurance"
            @update:modelValue="update('has_homeowners_insurance', $event)"
            binary
          />
          <label for="has_homeowners_insurance">I have homeowners insurance</label>
        </div>
      </div>

      <div class="form-field">
        <div class="checkbox-field">
          <Checkbox
            id="has_flood_insurance"
            :modelValue="formData.has_flood_insurance"
            @update:modelValue="update('has_flood_insurance', $event)"
            binary
          />
          <label for="has_flood_insurance">I have flood insurance</label>
        </div>
      </div>

      <div v-if="formData.has_homeowners_insurance || formData.has_flood_insurance" class="form-field full-width">
        <div class="checkbox-field">
          <Checkbox
            id="insurance_claim_filed"
            :modelValue="formData.insurance_claim_filed"
            @update:modelValue="update('insurance_claim_filed', $event)"
            binary
          />
          <label for="insurance_claim_filed">I have filed an insurance claim</label>
        </div>
        <small class="field-hint">
          Filing an insurance claim is recommended before applying for FEMA assistance
        </small>
      </div>

      <div class="section-divider full-width">
        <span>Additional Information</span>
      </div>

      <div class="form-field">
        <label for="citizenship_status">Citizenship Status</label>
        <Select
          id="citizenship_status"
          :modelValue="formData.citizenship_status"
          @update:modelValue="update('citizenship_status', $event)"
          :options="citizenshipOptions"
          optionLabel="label"
          optionValue="value"
        />
        <small class="field-hint">
          Required for federal program eligibility
        </small>
      </div>

      <div class="form-field">
        <div class="checkbox-field">
          <Checkbox
            id="is_veteran"
            :modelValue="formData.is_veteran"
            @update:modelValue="update('is_veteran', $event)"
            binary
          />
          <label for="is_veteran">I am a veteran or active military</label>
        </div>
      </div>

      <div class="form-field">
        <div class="checkbox-field">
          <Checkbox
            id="has_disability"
            :modelValue="formData.has_disability"
            @update:modelValue="update('has_disability', $event)"
            binary
          />
          <label for="has_disability">I have a disability</label>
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

const citizenshipOptions = [
  { label: 'U.S. Citizen', value: 'us_citizen' },
  { label: 'Permanent Resident (Green Card)', value: 'permanent_resident' },
  { label: 'Qualified Alien', value: 'qualified_alien' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to answer', value: 'decline_to_answer' },
];

const update = (field: string, value: any) => {
  emit('update', { [field]: value });
};

const fillDemoData = (data: Record<string, any>) => {
  emit('update', data);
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

.field-hint {
  font-size: 0.875rem;
  color: #94a3b8;
}

.benefits-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.checkbox-card {
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.checkbox-card:hover {
  border-color: #1e3a5f;
}

.checkbox-card.selected {
  border-color: #1e3a5f;
  background: #eff6ff;
}

.checkbox-card label {
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.checkbox-card label strong {
  color: #1e293b;
}

.checkbox-card label span {
  font-size: 0.75rem;
  color: #64748b;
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

.section-divider {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 0.5rem 0;
}

.section-divider::before,
.section-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}

.section-divider span {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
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

  .benefits-grid {
    grid-template-columns: 1fr;
  }
}
</style>
