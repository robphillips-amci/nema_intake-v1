<!-- Generated: components/weatherizationprojects/WeatherizationProjectLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="weatherizationproject.status"
        :severity="getStatusSeverity(weatherizationproject.status)"
        :class="`status-${weatherizationproject.status}`"
      />
    </div>

    <div v-if="availableTransitions.length > 0" class="transitions">
      <label>Available Actions</label>
      <div class="transition-buttons">
        <Button
          v-for="transition in availableTransitions"
          :key="transition.event"
          :label="formatTransitionLabel(transition.event)"
          :icon="getTransitionIcon(transition.event)"
          @click="handleTransition(transition.event)"
          :loading="loading"
          class="transition-button"
        />
      </div>
    </div>

    <div v-else class="no-transitions">
      <p>No actions available for current status</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useWeatherizationProjects } from '../../composables/useWeatherizationProjects';
import type { WeatherizationProject } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  weatherizationproject: WeatherizationProject;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useWeatherizationProjects();

const transitions = [
  {
    "from": "applied",
    "to": "audit_scheduled",
    "condition": "Eligibility verified, audit appointment set"
  },
  {
    "from": "audit_scheduled",
    "to": "audited",
    "condition": "audit_completed_date IS NOT NULL AND measures.length > 0"
  },
  {
    "from": "audited",
    "to": "approved",
    "condition": "Scope of work approved AND total_estimated_cost <= $10000 OR supervisor_approved",
    "action": "Create work order document"
  },
  {
    "from": "approved",
    "to": "contractor_assigned",
    "condition": "contractor_id IS NOT NULL",
    "action": "Send work order to contractor"
  },
  {
    "from": "contractor_assigned",
    "to": "work_in_progress",
    "condition": "work_start_date IS NOT NULL"
  },
  {
    "from": "work_in_progress",
    "to": "work_completed",
    "condition": "work_completion_date IS NOT NULL AND homeowner_signed_completion = true"
  },
  {
    "from": "work_completed",
    "to": "qc_inspection_scheduled",
    "condition": "QC inspector assigned, appointment set"
  },
  {
    "from": "qc_inspection_scheduled",
    "to": "qc_passed",
    "condition": "qc_passed = true AND blower_door_post_cfm IS NOT NULL"
  },
  {
    "from": "qc_inspection_scheduled",
    "to": "qc_failed",
    "condition": "qc_passed = false",
    "action": "Notify contractor of corrections needed"
  },
  {
    "from": "qc_failed",
    "to": "work_in_progress",
    "condition": "Contractor will correct issues"
  },
  {
    "from": "qc_passed",
    "to": "payment_approved",
    "condition": "invoice_received AND invoice <= total_estimated_cost * 1.1 OR supervisor_approved",
    "action": "Process payment to contractor"
  },
  {
    "from": "payment_approved",
    "to": "closed",
    "condition": "payment_date IS NOT NULL",
    "action": "Generate completion report for DOE/state"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.weatherizationproject.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.weatherizationproject.id, event);
    emit('transition');
  } catch (err) {
    console.error('Transition failed:', err);
  }
};

const formatTransitionLabel = (event: string) => {
  return event
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getTransitionIcon = (event: string) => {
  const iconMap: Record<string, string> = {
    start: 'pi pi-play',
    complete: 'pi pi-check',
    cancel: 'pi pi-times',
    approve: 'pi pi-check-circle',
    reject: 'pi pi-times-circle',
    escalate: 'pi pi-arrow-up',
    resolve: 'pi pi-check-square',
    close: 'pi pi-lock',
  };
  return iconMap[event] || 'pi pi-arrow-right';
};

const getStatusSeverity = (status: string) => {
  const severityMap: Record<string, string> = {
    'applied': 'secondary',
    'audit_scheduled': 'secondary',
    'audited': 'secondary',
    'approved': 'success',
    'contractor_assigned': 'secondary',
    'work_in_progress': 'secondary',
    'work_completed': 'secondary',
    'qc_inspection_scheduled': 'secondary',
    'qc_passed': 'secondary',
    'qc_failed': 'secondary',
    'payment_approved': 'secondary',
    'closed': 'success',
    'cancelled': 'danger'
  };
  return severityMap[status] || 'secondary';
};
</script>

<style scoped>
.lifecycle-actions {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.current-status,
.transitions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.current-status label,
.transitions label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.transition-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.no-transitions {
  color: var(--text-color-secondary);
  font-style: italic;
}
</style>
