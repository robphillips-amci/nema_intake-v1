<!-- Generated: components/familycases/FamilyCaseLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="familycase.status"
        :severity="getStatusSeverity(familycase.status)"
        :class="`status-${familycase.status}`"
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
import { useFamilyCases } from '../../composables/useFamilyCases';
import type { FamilyCase } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  familycase: FamilyCase;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useFamilyCases();

const transitions = [
  {
    "from": "intake",
    "to": "active",
    "condition": "initial_assessment_date IS NOT NULL AND goals.length > 0"
  },
  {
    "from": "active",
    "to": "inactive",
    "condition": "Family requests temporary break"
  },
  {
    "from": "inactive",
    "to": "active",
    "condition": "Family ready to resume services"
  },
  {
    "from": "active",
    "to": "closed_successful",
    "condition": "All major goals achieved OR family self-sufficient",
    "action": "Schedule 6-month follow-up"
  },
  {
    "from": "active",
    "to": "closed_unsuccessful",
    "condition": "closure_reason IS NOT NULL"
  },
  {
    "from": "active",
    "to": "closed_moved",
    "condition": "closure_reason = 'moved_out_of_area'"
  },
  {
    "from": "active",
    "to": "closed_unresponsive",
    "condition": "No contact for 90+ days after 3 documented attempts"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.familycase.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.familycase.id, event);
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
    'intake': 'secondary',
    'active': 'success',
    'inactive': 'secondary',
    'closed_successful': 'secondary',
    'closed_unsuccessful': 'secondary',
    'closed_moved': 'secondary',
    'closed_unresponsive': 'secondary'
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
