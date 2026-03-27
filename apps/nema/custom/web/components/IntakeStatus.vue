<template>
  <div class="status-container">
    <div class="status-card">
      <div v-if="loading" class="loading-state">
        <i class="pi pi-spin pi-spinner"></i>
        <p>Loading application status...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <i class="pi pi-exclamation-circle"></i>
        <h2>Application Not Found</h2>
        <p>{{ error }}</p>
        <Button
          label="Start New Application"
          icon="pi pi-plus"
          @click="$router.push('/intake')"
        />
      </div>

      <div v-else class="status-content">
        <div class="status-header">
          <div class="status-badge" :class="status">
            {{ statusLabel }}
          </div>
          <h1>Application Status</h1>
          <p class="confirmation-code">
            Confirmation: <strong>{{ confirmationCode }}</strong>
          </p>
        </div>

        <div v-if="submittedAt" class="submitted-info">
          <i class="pi pi-calendar"></i>
          <span>Submitted on {{ formatDate(submittedAt) }}</span>
        </div>

        <!-- Eligibility Results -->
        <div v-if="eligibility && eligibility.length > 0" class="eligibility-section">
          <h2>Your Eligibility Results</h2>

          <div class="program-list">
            <div
              v-for="program in eligibility"
              :key="program.id"
              class="program-item"
              :class="program.eligibility_status"
            >
              <div class="program-status">
                <i :class="statusIcon(program.eligibility_status)"></i>
              </div>
              <div class="program-info">
                <strong>{{ program.name }}</strong>
                <span class="program-type">{{ formatProgramType(program.program_type) }}</span>
              </div>
              <div class="program-result">
                {{ formatEligibilityStatus(program.eligibility_status) }}
              </div>
            </div>
          </div>
        </div>

        <div class="actions">
          <Button
            label="Print Results"
            icon="pi pi-print"
            severity="secondary"
            @click="printResults"
          />
          <Button
            label="Start New Application"
            icon="pi pi-plus"
            @click="$router.push('/intake')"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import Button from 'primevue/button';

const route = useRoute();

const confirmationCode = computed(() => route.params.confirmationCode as string);
const loading = ref(true);
const error = ref('');
const status = ref('');
const submittedAt = ref<string | null>(null);
const eligibility = ref<any[]>([]);

const statusLabel = computed(() => {
  switch (status.value) {
    case 'submitted':
      return 'Submitted';
    case 'in_progress':
      return 'In Progress';
    case 'processing':
      return 'Processing';
    case 'completed':
      return 'Completed';
    default:
      return status.value;
  }
});

const statusIcon = (eligibilityStatus: string) => {
  switch (eligibilityStatus) {
    case 'eligible':
      return 'pi pi-check-circle';
    case 'may_qualify':
      return 'pi pi-info-circle';
    case 'not_eligible':
      return 'pi pi-times-circle';
    default:
      return 'pi pi-question-circle';
  }
};

const formatEligibilityStatus = (eligibilityStatus: string) => {
  switch (eligibilityStatus) {
    case 'eligible':
      return 'Eligible';
    case 'may_qualify':
      return 'May Qualify';
    case 'not_eligible':
      return 'Not Eligible';
    default:
      return eligibilityStatus;
  }
};

const formatProgramType = (type: string) => {
  const types: Record<string, string> = {
    federal: 'Federal',
    state: 'State',
    nonprofit: 'Nonprofit',
    local: 'Local',
  };
  return types[type] || type;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const printResults = () => {
  window.print();
};

onMounted(async () => {
  try {
    const response = await fetch(`/api/intake/status/${confirmationCode.value}`);

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Application not found');
    }

    const data = await response.json();
    status.value = data.status;
    submittedAt.value = data.submitted_at;
    eligibility.value = data.eligibility || [];
  } catch (err: any) {
    error.value = err.message || 'Could not find your application.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.status-container {
  min-height: 100vh;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
  padding: 2rem;
}

.status-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 600px;
  width: 100%;
  margin-top: 2rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.loading-state,
.error-state {
  text-align: center;
  padding: 2rem;
}

.loading-state i,
.error-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.loading-state i {
  color: #1e3a5f;
}

.error-state i {
  color: #ef4444;
}

.error-state h2 {
  margin: 0 0 0.5rem 0;
  color: #1e293b;
}

.error-state p {
  margin: 0 0 1.5rem 0;
  color: #64748b;
}

.status-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.status-badge.submitted {
  background: #dcfce7;
  color: #166534;
}

.status-badge.in_progress {
  background: #fef9c3;
  color: #854d0e;
}

.status-badge.processing {
  background: #eff6ff;
  color: #1d4ed8;
}

.status-badge.completed {
  background: #dcfce7;
  color: #166534;
}

.status-header h1 {
  margin: 0.5rem 0;
  color: #1e3a5f;
  font-size: 1.5rem;
}

.confirmation-code {
  margin: 0;
  color: #64748b;
}

.confirmation-code strong {
  color: #1e293b;
  font-family: monospace;
}

.submitted-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  color: #64748b;
  font-size: 0.875rem;
}

.eligibility-section {
  margin-bottom: 1.5rem;
}

.eligibility-section h2 {
  font-size: 1.125rem;
  color: #1e3a5f;
  margin: 0 0 1rem 0;
}

.program-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.program-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.program-item.eligible {
  background: #f0fdf4;
  border-color: #22c55e;
}

.program-item.may_qualify {
  background: #fefce8;
  border-color: #eab308;
}

.program-item.not_eligible {
  background: #f8fafc;
  border-color: #e2e8f0;
}

.program-status {
  font-size: 1.25rem;
}

.program-item.eligible .program-status {
  color: #22c55e;
}

.program-item.may_qualify .program-status {
  color: #eab308;
}

.program-item.not_eligible .program-status {
  color: #94a3b8;
}

.program-info {
  flex: 1;
}

.program-info strong {
  display: block;
  color: #1e293b;
}

.program-type {
  font-size: 0.75rem;
  color: #64748b;
}

.program-result {
  font-size: 0.875rem;
  font-weight: 500;
}

.program-item.eligible .program-result {
  color: #166534;
}

.program-item.may_qualify .program-result {
  color: #854d0e;
}

.program-item.not_eligible .program-result {
  color: #64748b;
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

@media (max-width: 480px) {
  .actions {
    flex-direction: column;
  }
}

@media print {
  .status-container {
    background: white;
    padding: 0;
  }

  .status-card {
    box-shadow: none;
    margin: 0;
    max-width: none;
  }

  .actions {
    display: none;
  }
}
</style>
