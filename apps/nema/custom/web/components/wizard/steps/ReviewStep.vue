<template>
  <div class="step-content">
    <div class="step-header">
      <h2>Review Your Information</h2>
      <p class="step-description">
        Please review your information before submitting. Click any section to make changes.
      </p>
    </div>

    <div class="review-sections">
      <div class="review-section" @click="$emit('back'); goToSection('contact')">
        <div class="section-header">
          <h3><i class="pi pi-user"></i> Contact Information</h3>
          <Button icon="pi pi-pencil" text size="small" />
        </div>
        <div class="section-content">
          <div class="review-item">
            <span class="label">Name</span>
            <span class="value">{{ formData.first_name }} {{ formData.last_name }}</span>
          </div>
          <div class="review-item">
            <span class="label">Phone</span>
            <span class="value">{{ formData.phone_number }}</span>
          </div>
          <div v-if="formData.email" class="review-item">
            <span class="label">Email</span>
            <span class="value">{{ formData.email }}</span>
          </div>
          <div class="review-item">
            <span class="label">Contact Preference</span>
            <span class="value">{{ formatContactMethod(formData.preferred_contact_method) }}</span>
          </div>
        </div>
      </div>

      <div class="review-section">
        <div class="section-header">
          <h3><i class="pi pi-home"></i> Household Information</h3>
          <Button icon="pi pi-pencil" text size="small" />
        </div>
        <div class="section-content">
          <div class="review-item">
            <span class="label">Household Size</span>
            <span class="value">{{ formData.household_size }} {{ formData.household_size === 1 ? 'person' : 'people' }}</span>
          </div>
          <div class="review-item">
            <span class="label">Address</span>
            <span class="value">
              {{ formData.damaged_address_street }}<br>
              {{ formData.damaged_address_city }}, {{ formData.damaged_address_state }} {{ formData.damaged_address_zip }}
            </span>
          </div>
          <div class="review-item">
            <span class="label">County</span>
            <span class="value">{{ formData.damaged_address_county }}</span>
          </div>
          <div class="review-item">
            <span class="label">Ownership</span>
            <span class="value">{{ formatOwnership(formData.owns_or_rents) }}</span>
          </div>
        </div>
      </div>

      <div class="review-section">
        <div class="section-header">
          <h3><i class="pi pi-exclamation-triangle"></i> Damage Assessment</h3>
          <Button icon="pi pi-pencil" text size="small" />
        </div>
        <div class="section-content">
          <div class="review-item">
            <span class="label">Damage Level</span>
            <span class="value damage-badge" :class="formData.damage_level">
              {{ formatDamageLevel(formData.damage_level) }}
            </span>
          </div>
          <div class="review-item">
            <span class="label">Home Livable</span>
            <span class="value">{{ formData.home_habitable ? 'Yes' : 'No' }}</span>
          </div>
          <div class="review-item">
            <span class="label">Currently Displaced</span>
            <span class="value">{{ formData.is_displaced ? 'Yes' : 'No' }}</span>
          </div>
        </div>
      </div>

      <div class="review-section">
        <div class="section-header">
          <h3><i class="pi pi-dollar"></i> Income & Benefits</h3>
          <Button icon="pi pi-pencil" text size="small" />
        </div>
        <div class="section-content">
          <div class="review-item">
            <span class="label">Annual Income</span>
            <span class="value">{{ formatCurrency(formData.pre_disaster_annual_income) }}</span>
          </div>
          <div v-if="formData.receives_snap || formData.receives_tanf || formData.receives_ssi" class="review-item">
            <span class="label">Benefits</span>
            <span class="value">
              <span v-if="formData.receives_snap" class="benefit-tag">SNAP</span>
              <span v-if="formData.receives_tanf" class="benefit-tag">TANF</span>
              <span v-if="formData.receives_ssi" class="benefit-tag">SSI</span>
            </span>
          </div>
          <div class="review-item">
            <span class="label">Insurance</span>
            <span class="value">
              {{ formatInsurance() }}
            </span>
          </div>
          <div class="review-item">
            <span class="label">Citizenship</span>
            <span class="value">{{ formatCitizenship(formData.citizenship_status) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="consent-section">
      <div class="checkbox-field">
        <Checkbox
          id="consent"
          v-model="consentGiven"
          binary
        />
        <label for="consent">
          I certify that the information provided is true and accurate to the best of my knowledge.
          I understand that providing false information may result in denial of benefits or legal action.
        </label>
      </div>
    </div>

    <div class="form-actions">
      <Button
        type="button"
        label="Back"
        icon="pi pi-arrow-left"
        severity="secondary"
        @click="$emit('back')"
      />
      <Button
        label="Submit Application"
        icon="pi pi-check"
        :loading="loading"
        :disabled="!consentGiven"
        @click="$emit('submit-application')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Checkbox from 'primevue/checkbox';
import Button from 'primevue/button';

const props = defineProps<{
  formData: Record<string, any>;
  errors: Record<string, string>;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update', data: Record<string, any>): void;
  (e: 'next'): void;
  (e: 'back'): void;
  (e: 'submit-application'): void;
}>();

const consentGiven = ref(false);

const goToSection = (section: string) => {
  // This would typically navigate back to a specific section
  // For now, the parent handles navigation
};

const formatContactMethod = (method: string) => {
  const methods: Record<string, string> = {
    phone: 'Phone Call',
    text: 'Text Message',
    email: 'Email',
  };
  return methods[method] || method;
};

const formatOwnership = (ownership: string) => {
  const options: Record<string, string> = {
    own: 'Own',
    rent: 'Rent',
    living_with_others: 'Living with others',
    homeless_before_disaster: 'Homeless before disaster',
  };
  return options[ownership] || ownership;
};

const formatDamageLevel = (level: string) => {
  const levels: Record<string, string> = {
    none: 'No Damage',
    minor: 'Minor Damage',
    major: 'Major Damage',
    destroyed: 'Destroyed',
  };
  return levels[level] || level;
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatInsurance = () => {
  const insurance: string[] = [];
  if (props.formData.has_homeowners_insurance) insurance.push('Homeowners');
  if (props.formData.has_flood_insurance) insurance.push('Flood');
  if (insurance.length === 0) return 'None';

  const result = insurance.join(', ');
  if (props.formData.insurance_claim_filed) {
    return `${result} (Claim Filed)`;
  }
  return result;
};

const formatCitizenship = (status: string) => {
  const statuses: Record<string, string> = {
    us_citizen: 'U.S. Citizen',
    permanent_resident: 'Permanent Resident',
    qualified_alien: 'Qualified Alien',
    other: 'Other',
    decline_to_answer: 'Prefer not to answer',
  };
  return statuses[status] || status;
};
</script>

<style scoped>
.step-content {
  max-width: 700px;
  margin: 0 auto;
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

.review-sections {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.review-section {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.review-section:hover {
  border-color: #1e3a5f;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-header {
  background: #f8fafc;
  padding: 0.75rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
}

.section-header h3 {
  margin: 0;
  font-size: 1rem;
  color: #1e3a5f;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-content {
  padding: 1rem;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.review-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.review-item .label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.review-item .value {
  color: #1e293b;
  font-weight: 500;
}

.damage-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
}

.damage-badge.none {
  background: #dcfce7;
  color: #166534;
}

.damage-badge.minor {
  background: #fef9c3;
  color: #854d0e;
}

.damage-badge.major {
  background: #fed7aa;
  color: #9a3412;
}

.damage-badge.destroyed {
  background: #fecaca;
  color: #991b1b;
}

.benefit-tag {
  display: inline-block;
  background: #eff6ff;
  color: #1d4ed8;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-right: 0.25rem;
}

.consent-section {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #fef3c7;
  border-radius: 8px;
}

.checkbox-field {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.checkbox-field label {
  font-size: 0.875rem;
  color: #92400e;
  line-height: 1.5;
  cursor: pointer;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1.5rem;
}

@media (max-width: 768px) {
  .section-content {
    grid-template-columns: 1fr;
  }
}
</style>
