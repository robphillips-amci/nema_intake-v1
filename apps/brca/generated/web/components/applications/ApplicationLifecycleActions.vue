<!-- Generated: components/applications/ApplicationLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="application.status"
        :severity="getStatusSeverity(application.status)"
        :class="`status-${application.status}`"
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
import { useApplications } from '../../composables/useApplications';
import type { Application } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  application: Application;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useApplications();

const transitions = [
  {
    "from": "draft",
    "to": "submitted",
    "condition": "submission_complete = true",
    "action": "Assign to case manager queue"
  },
  {
    "from": "submitted",
    "to": "under_review",
    "condition": "Picked up by staff",
    "action": "Start SLA timer"
  },
  {
    "from": "under_review",
    "to": "documents_needed",
    "condition": "Missing required documents",
    "action": "Send document request letter"
  },
  {
    "from": "documents_needed",
    "to": "under_review",
    "condition": "Documents received"
  },
  {
    "from": "under_review",
    "to": "eligibility_determined",
    "condition": "All eligibility checks complete",
    "action": "Generate determination records"
  },
  {
    "from": "eligibility_determined",
    "to": "approved",
    "condition": "Eligible for at least one program",
    "action": "Send approval letter, create enrollments"
  },
  {
    "from": "eligibility_determined",
    "to": "denied",
    "condition": "Not eligible for any program",
    "action": "Send denial letter with reasons"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.application.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.application.id, event);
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
    'draft': 'info',
    'submitted': 'secondary',
    'under_review': 'secondary',
    'documents_needed': 'secondary',
    'eligibility_determined': 'secondary',
    'approved': 'success',
    'denied': 'secondary',
    'withdrawn': 'secondary'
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
