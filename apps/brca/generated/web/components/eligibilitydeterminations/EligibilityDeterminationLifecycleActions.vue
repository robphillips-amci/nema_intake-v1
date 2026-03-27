<!-- Generated: components/eligibilitydeterminations/EligibilityDeterminationLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="eligibilitydetermination.status"
        :severity="getStatusSeverity(eligibilitydetermination.status)"
        :class="`status-${eligibilitydetermination.status}`"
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
import { useEligibilityDeterminations } from '../../composables/useEligibilityDeterminations';
import type { EligibilityDetermination } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  eligibilitydetermination: EligibilityDetermination;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useEligibilityDeterminations();

const transitions = [
  {
    "from": "pending_verification",
    "to": [
      "eligible",
      "not_eligible",
      "pending_documents"
    ]
  },
  {
    "from": "pending_documents",
    "to": [
      "pending_verification",
      "not_eligible"
    ]
  },
  {
    "from": "conditionally_eligible",
    "to": [
      "eligible",
      "not_eligible"
    ]
  },
  {
    "from": "eligible",
    "to": [
      "expired",
      "not_eligible"
    ]
  },
  {
    "from": "not_eligible",
    "to": [
      "pending_verification"
    ]
  },
  {
    "from": "expired",
    "to": [
      "pending_verification"
    ]
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.eligibilitydetermination.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.eligibilitydetermination.id, event);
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
    'pending_verification': 'secondary',
    'pending_documents': 'secondary',
    'eligible': 'secondary',
    'not_eligible': 'secondary',
    'conditionally_eligible': 'secondary',
    'expired': 'secondary'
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
