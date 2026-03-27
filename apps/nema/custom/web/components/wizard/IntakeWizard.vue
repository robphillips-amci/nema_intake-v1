<template>
  <WizardLayout
    :steps="steps"
    :current-step="currentStepIndex"
    :completed-steps="completedSteps"
    @step-click="goToStep"
  >
    <div class="wizard-step-container">
      <Transition name="fade" mode="out-in">
        <component
          :is="currentStepComponent"
          :key="currentSection"
          :form-data="formData"
          :errors="errors"
          :loading="loading"
          :results="eligibilityResults"
          :application-id="applicationId"
          @update="updateFormData"
          @next="nextStep"
          @back="prevStep"
          @submit-application="submitApplication"
          @restart="restartApplication"
        />
      </Transition>
    </div>
  </WizardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, markRaw } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import WizardLayout from '../../layouts/WizardLayout.vue';

// Step Components
import ContactStep from './steps/ContactStep.vue';
import HouseholdStep from './steps/HouseholdStep.vue';
import DamageStep from './steps/DamageStep.vue';
import IncomeStep from './steps/IncomeStep.vue';
import ReviewStep from './steps/ReviewStep.vue';
import EligibilityResults from './EligibilityResults.vue';

const route = useRoute();
const router = useRouter();
const toast = useToast();

// Wizard steps configuration
const steps = [
  { id: 'contact', label: 'Contact Info', component: markRaw(ContactStep) },
  { id: 'household', label: 'Household', component: markRaw(HouseholdStep) },
  { id: 'damage', label: 'Damage', component: markRaw(DamageStep) },
  { id: 'income', label: 'Income', component: markRaw(IncomeStep) },
  { id: 'review', label: 'Review', component: markRaw(ReviewStep) },
  { id: 'results', label: 'Results', component: markRaw(EligibilityResults) },
];

// State
const currentSection = ref('contact');
const completedSteps = ref<string[]>([]);
const loading = ref(false);
const errors = ref<Record<string, string>>({});
const applicationId = ref<string | null>(null);
const eligibilityResults = ref<any>(null);

// Form data for all steps
const formData = ref({
  // Contact Info
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  preferred_contact_method: 'phone',
  language_preference: 'english',

  // Household Info
  household_size: 1,
  damaged_address_street: '',
  damaged_address_city: '',
  damaged_address_county: '',
  damaged_address_state: 'NC',
  damaged_address_zip: '',
  owns_or_rents: 'own',
  is_primary_residence: true,

  // Damage Assessment
  damage_level: 'none',
  home_habitable: true,
  is_displaced: false,
  damage_description: '',

  // Income & Benefits
  pre_disaster_annual_income: 0,
  receives_snap: false,
  receives_tanf: false,
  receives_ssi: false,
  has_homeowners_insurance: false,
  has_flood_insurance: false,
  insurance_claim_filed: false,

  // Individual Info
  citizenship_status: 'us_citizen',
  is_veteran: false,
  has_disability: false,

  // Disaster Info (will be set from route or API)
  disaster_event_id: '',
});

// Computed
const currentStepIndex = computed(() => {
  return steps.findIndex(s => s.id === currentSection.value);
});

const currentStepComponent = computed(() => {
  const step = steps.find(s => s.id === currentSection.value);
  return step?.component || ContactStep;
});

// Methods
const updateFormData = (updates: Record<string, any>) => {
  formData.value = { ...formData.value, ...updates };
  errors.value = {}; // Clear errors on update
};

const validateStep = (stepId: string): boolean => {
  errors.value = {};

  switch (stepId) {
    case 'contact':
      if (!formData.value.first_name) errors.value.first_name = 'First name is required';
      if (!formData.value.last_name) errors.value.last_name = 'Last name is required';
      if (!formData.value.phone_number) errors.value.phone_number = 'Phone number is required';
      break;

    case 'household':
      if (!formData.value.damaged_address_street) errors.value.damaged_address_street = 'Street address is required';
      if (!formData.value.damaged_address_city) errors.value.damaged_address_city = 'City is required';
      if (!formData.value.damaged_address_county) errors.value.damaged_address_county = 'County is required';
      if (!formData.value.damaged_address_zip) errors.value.damaged_address_zip = 'ZIP code is required';
      if (formData.value.household_size < 1) errors.value.household_size = 'Household size must be at least 1';
      break;

    case 'damage':
      if (!formData.value.damage_level) errors.value.damage_level = 'Please select a damage level';
      break;

    case 'income':
      // Income is optional but should be a valid number
      break;
  }

  return Object.keys(errors.value).length === 0;
};

const nextStep = () => {
  const currentStep = steps[currentStepIndex.value];

  if (!validateStep(currentStep.id)) {
    toast.add({
      severity: 'error',
      summary: 'Please fix the errors before continuing',
      life: 3000,
    });
    return;
  }

  // Mark current step as completed
  if (!completedSteps.value.includes(currentStep.id)) {
    completedSteps.value.push(currentStep.id);
  }

  // Move to next step
  if (currentStepIndex.value < steps.length - 1) {
    currentSection.value = steps[currentStepIndex.value + 1].id;
    saveProgress();
  }
};

const prevStep = () => {
  if (currentStepIndex.value > 0) {
    currentSection.value = steps[currentStepIndex.value - 1].id;
  }
};

const goToStep = (index: number) => {
  const targetStep = steps[index];
  if (completedSteps.value.includes(targetStep.id) || currentStepIndex.value === index) {
    currentSection.value = targetStep.id;
  }
};

const saveProgress = async () => {
  // Auto-save progress to server
  try {
    // TODO: Implement save to IntakeApplication
    console.log('Saving progress...', formData.value);
  } catch (err) {
    console.error('Failed to save progress:', err);
  }
};

const validateAllSteps = (): boolean => {
  errors.value = {};

  // Contact validation
  if (!formData.value.first_name) errors.value.first_name = 'First name is required';
  if (!formData.value.last_name) errors.value.last_name = 'Last name is required';
  if (!formData.value.phone_number) errors.value.phone_number = 'Phone number is required';

  // Household validation
  if (!formData.value.damaged_address_street) errors.value.damaged_address_street = 'Street address is required';
  if (!formData.value.damaged_address_city) errors.value.damaged_address_city = 'City is required';
  if (!formData.value.damaged_address_county) errors.value.damaged_address_county = 'County is required';
  if (!formData.value.damaged_address_zip) errors.value.damaged_address_zip = 'ZIP code is required';
  if (formData.value.household_size < 1) errors.value.household_size = 'Household size must be at least 1';

  // Damage validation
  if (!formData.value.damage_level) errors.value.damage_level = 'Please select a damage level';

  // Disaster validation
  if (!formData.value.disaster_event_id) errors.value.disaster_event_id = 'No active disaster found';

  return Object.keys(errors.value).length === 0;
};

const submitApplication = async () => {
  // Final validation before submit
  if (!validateAllSteps()) {
    const missingFields = Object.keys(errors.value).join(', ');
    console.error('Validation failed:', errors.value);
    toast.add({
      severity: 'error',
      summary: 'Missing Information',
      detail: `Please complete all required fields: ${missingFields}`,
      life: 5000,
    });
    return;
  }

  loading.value = true;

  try {
    console.log('Submitting form data:', formData.value);

    // First, create household and survivor records
    const response = await fetch('/api/intake/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData.value),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Server error:', errorData);
      throw new Error(errorData.error || 'Failed to submit application');
    }

    const result = await response.json();
    eligibilityResults.value = result.eligibility;
    applicationId.value = result.application_id;

    // Mark review as completed and move to results
    if (!completedSteps.value.includes('review')) {
      completedSteps.value.push('review');
    }
    currentSection.value = 'results';

    toast.add({
      severity: 'success',
      summary: 'Application Submitted',
      detail: 'Your eligibility has been determined.',
      life: 5000,
    });
  } catch (err) {
    console.error('Submit error:', err);
    toast.add({
      severity: 'error',
      summary: 'Submission Failed',
      detail: 'Please try again or call for assistance.',
      life: 5000,
    });
  } finally {
    loading.value = false;
  }
};

const restartApplication = () => {
  // Reset all state
  currentSection.value = 'contact';
  completedSteps.value = [];
  eligibilityResults.value = null;
  applicationId.value = null;
  errors.value = {};

  // Reset form data to defaults
  formData.value = {
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    preferred_contact_method: 'phone',
    language_preference: 'english',
    household_size: 1,
    damaged_address_street: '',
    damaged_address_city: '',
    damaged_address_county: '',
    damaged_address_state: 'NC',
    damaged_address_zip: '',
    owns_or_rents: 'own',
    is_primary_residence: true,
    damage_level: 'none',
    home_habitable: true,
    is_displaced: false,
    damage_description: '',
    pre_disaster_annual_income: 0,
    receives_snap: false,
    receives_tanf: false,
    receives_ssi: false,
    has_homeowners_insurance: false,
    has_flood_insurance: false,
    insurance_claim_filed: false,
    citizenship_status: 'us_citizen',
    is_veteran: false,
    has_disability: false,
    disaster_event_id: formData.value.disaster_event_id, // Keep disaster ID
  };
};

// Initialize
onMounted(async () => {
  // Get disaster_event_id from route or fetch active disaster
  if (route.query.disaster) {
    formData.value.disaster_event_id = route.query.disaster as string;
    console.log('Using disaster from route:', formData.value.disaster_event_id);
  } else {
    // Fetch active disaster
    try {
      console.log('Fetching active disaster...');
      const response = await fetch('/api/disasterevents?is_active=true&limit=1');
      const data = await response.json();
      console.log('Disaster events response:', data);

      if (data.data?.length > 0) {
        formData.value.disaster_event_id = data.data[0].id;
        console.log('Found active disaster:', data.data[0].disaster_name, formData.value.disaster_event_id);
      } else {
        console.warn('No active disaster found! Application may fail to submit.');
        toast.add({
          severity: 'warn',
          summary: 'No Active Disaster',
          detail: 'No disaster is currently accepting applications.',
          life: 5000,
        });
      }
    } catch (err) {
      console.error('Failed to fetch active disaster:', err);
      toast.add({
        severity: 'error',
        summary: 'Connection Error',
        detail: 'Unable to connect to the server. Please try again.',
        life: 5000,
      });
    }
  }

  // Check for resume code in route
  if (route.query.resume) {
    // TODO: Load saved application
  }
});
</script>

<style scoped>
.wizard-step-container {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
