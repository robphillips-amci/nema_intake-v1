<template>
  <div class="results-content">
    <div class="results-header">
      <div class="success-icon">
        <i class="pi pi-check-circle"></i>
      </div>
      <h2>Your Recovery Roadmap</h2>
      <p class="results-description">
        Based on your information, here are the assistance programs you may qualify for.
        Click on any program to learn more and apply.
      </p>
    </div>

    <div v-if="loading" class="loading-state">
      <i class="pi pi-spin pi-spinner"></i>
      <p>Checking your eligibility...</p>
    </div>

    <template v-else>
      <!-- Eligible Programs -->
      <div v-if="eligiblePrograms.length > 0" class="program-section">
        <h3 class="section-title eligible">
          <i class="pi pi-check-circle"></i>
          You Qualify For ({{ eligiblePrograms.length }})
        </h3>
        <div class="program-grid">
          <ProgramCard
            v-for="program in eligiblePrograms"
            :key="program.id"
            :program="program"
            status="eligible"
            @apply="handleApply"
          />
        </div>
      </div>

      <!-- May Qualify Programs -->
      <div v-if="mayQualifyPrograms.length > 0" class="program-section">
        <h3 class="section-title may-qualify">
          <i class="pi pi-info-circle"></i>
          May Qualify - More Info Needed ({{ mayQualifyPrograms.length }})
        </h3>
        <div class="program-grid">
          <ProgramCard
            v-for="program in mayQualifyPrograms"
            :key="program.id"
            :program="program"
            status="may_qualify"
            @apply="handleApply"
          />
        </div>
      </div>

      <!-- Not Eligible Programs -->
      <div v-if="notEligiblePrograms.length > 0" class="program-section">
        <h3 class="section-title not-eligible">
          <i class="pi pi-times-circle"></i>
          Not Eligible ({{ notEligiblePrograms.length }})
        </h3>
        <div class="program-grid collapsed">
          <ProgramCard
            v-for="program in notEligiblePrograms"
            :key="program.id"
            :program="program"
            status="not_eligible"
            :collapsed="true"
          />
        </div>
      </div>

      <!-- Next Steps -->
      <div class="next-steps">
        <h3>Next Steps</h3>
        <ol class="steps-list">
          <li>
            <strong>Apply to FEMA first</strong> - Federal assistance is the foundation of disaster recovery
          </li>
          <li>
            <strong>File insurance claims</strong> - If you have homeowners or flood insurance
          </li>
          <li>
            <strong>Apply to state programs</strong> - Additional assistance may be available
          </li>
          <li>
            <strong>Contact local nonprofits</strong> - Organizations like Red Cross provide immediate help
          </li>
        </ol>
      </div>

      <!-- Reference Number -->
      <div class="reference-info">
        <p>
          <strong>Application Reference:</strong> {{ applicationId }}
        </p>
        <p class="save-note">
          Save this number to check your status or resume your application later.
        </p>
      </div>

      <div class="results-actions">
        <Button
          label="Print Results"
          icon="pi pi-print"
          severity="secondary"
          @click="printResults"
        />
        <Button
          label="Start New Application"
          icon="pi pi-refresh"
          @click="$emit('restart')"
        />
      </div>
    </template>

    <!-- Guided Handoff Modal -->
    <Dialog
      v-model:visible="showHandoff"
      :header="handoffProgram?.name"
      :modal="true"
      :style="{ width: '500px' }"
    >
      <div v-if="handoffProgram" class="handoff-content">
        <p class="handoff-intro">
          This is a federal program. You'll need to apply directly on their website.
        </p>

        <div class="handoff-info">
          <h4>Information to have ready:</h4>
          <ul>
            <li>Social Security Number</li>
            <li>Address of damaged property</li>
            <li>Current mailing address</li>
            <li>Phone number</li>
            <li>Insurance information</li>
            <li>Bank account info (for direct deposit)</li>
          </ul>
        </div>

        <div class="copy-section">
          <h4>Your Pre-filled Information:</h4>
          <div class="copy-box">
            <p><strong>Name:</strong> {{ formData.first_name }} {{ formData.last_name }}</p>
            <p><strong>Phone:</strong> {{ formData.phone_number }}</p>
            <p><strong>Address:</strong> {{ formData.damaged_address_street }}, {{ formData.damaged_address_city }}, {{ formData.damaged_address_state }} {{ formData.damaged_address_zip }}</p>
          </div>
          <Button
            label="Copy to Clipboard"
            icon="pi pi-copy"
            severity="secondary"
            size="small"
            @click="copyInfo"
          />
        </div>

        <div class="handoff-actions">
          <Button
            :label="`Go to ${handoffProgram.name}`"
            icon="pi pi-external-link"
            @click="openExternalLink(handoffProgram.application_url)"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import ProgramCard from './ProgramCard.vue';

interface Program {
  id: string;
  name: string;
  description: string;
  program_type: string;
  max_benefit_amount?: number;
  application_url?: string;
  eligibility_status: 'eligible' | 'may_qualify' | 'not_eligible';
  eligibility_reasons?: string[];
}

const props = withDefaults(defineProps<{
  formData: Record<string, any>;
  results?: Program[];
  applicationId?: string | null;
  loading: boolean;
}>(), {
  results: () => [],
  applicationId: 'N/A',
});

const emit = defineEmits<{
  (e: 'restart'): void;
}>();

const showHandoff = ref(false);
const handoffProgram = ref<Program | null>(null);

const eligiblePrograms = computed(() =>
  props.results.filter(p => p.eligibility_status === 'eligible')
);

const mayQualifyPrograms = computed(() =>
  props.results.filter(p => p.eligibility_status === 'may_qualify')
);

const notEligiblePrograms = computed(() =>
  props.results.filter(p => p.eligibility_status === 'not_eligible')
);

const handleApply = (program: Program) => {
  if (program.program_type === 'federal') {
    handoffProgram.value = program;
    showHandoff.value = true;
  } else if (program.application_url) {
    window.open(program.application_url, '_blank');
  }
};

const openExternalLink = (url?: string) => {
  if (url) {
    window.open(url, '_blank');
  }
  showHandoff.value = false;
};

const copyInfo = () => {
  const info = `Name: ${props.formData.first_name} ${props.formData.last_name}
Phone: ${props.formData.phone_number}
Address: ${props.formData.damaged_address_street}, ${props.formData.damaged_address_city}, ${props.formData.damaged_address_state} ${props.formData.damaged_address_zip}`;

  navigator.clipboard.writeText(info);
};

const printResults = () => {
  window.print();
};
</script>

<style scoped>
.results-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;
}

.results-header {
  text-align: center;
  margin-bottom: 2rem;
}

.success-icon {
  font-size: 4rem;
  color: #22c55e;
  margin-bottom: 1rem;
}

.results-header h2 {
  margin: 0 0 0.5rem 0;
  color: #1e3a5f;
}

.results-description {
  color: #64748b;
  margin: 0;
}

.loading-state {
  text-align: center;
  padding: 3rem;
}

.loading-state i {
  font-size: 3rem;
  color: #1e3a5f;
}

.loading-state p {
  margin-top: 1rem;
  color: #64748b;
}

.program-section {
  margin-bottom: 2rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  margin: 0 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid;
}

.section-title.eligible {
  color: #166534;
  border-color: #22c55e;
}

.section-title.may-qualify {
  color: #854d0e;
  border-color: #eab308;
}

.section-title.not-eligible {
  color: #64748b;
  border-color: #e2e8f0;
}

.program-grid {
  display: grid;
  gap: 1rem;
}

.program-grid.collapsed {
  opacity: 0.7;
}

.next-steps {
  background: #f0f9ff;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.next-steps h3 {
  margin: 0 0 1rem 0;
  color: #1e3a5f;
}

.steps-list {
  margin: 0;
  padding-left: 1.25rem;
}

.steps-list li {
  margin-bottom: 0.75rem;
  color: #334155;
}

.steps-list li:last-child {
  margin-bottom: 0;
}

.reference-info {
  background: #fef3c7;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.reference-info p {
  margin: 0;
  color: #92400e;
}

.save-note {
  font-size: 0.875rem;
  margin-top: 0.5rem !important;
}

.results-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

/* Handoff Modal Styles */
.handoff-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.handoff-intro {
  margin: 0;
  color: #64748b;
}

.handoff-info h4 {
  margin: 0 0 0.5rem 0;
  color: #1e3a5f;
}

.handoff-info ul {
  margin: 0;
  padding-left: 1.25rem;
}

.handoff-info li {
  margin-bottom: 0.25rem;
  color: #334155;
}

.copy-section h4 {
  margin: 0 0 0.5rem 0;
  color: #1e3a5f;
}

.copy-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
}

.copy-box p {
  margin: 0 0 0.25rem 0;
  font-size: 0.875rem;
}

.copy-box p:last-child {
  margin-bottom: 0;
}

.handoff-actions {
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .results-actions {
    flex-direction: column;
  }
}

@media print {
  .results-actions,
  .handoff-content {
    display: none;
  }
}
</style>
