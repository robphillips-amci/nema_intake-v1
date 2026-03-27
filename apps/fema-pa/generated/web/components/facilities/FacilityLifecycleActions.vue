<!-- Generated: components/facilities/FacilityLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="facility.status"
        :severity="getStatusSeverity(facility.status)"
        :class="`status-${facility.status}`"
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
import { useFacilitys } from '../../composables/useFacilitys';
import type { Facility } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  facility: Facility;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useFacilitys();

const transitions = [
  {
    "from": "active",
    "to": "damaged"
  },
  {
    "from": "damaged",
    "to": "under_repair"
  },
  {
    "from": "under_repair",
    "to": "active"
  },
  {
    "from": "damaged",
    "to": "demolished"
  },
  {
    "from": "under_repair",
    "to": "demolished"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.facility.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.facility.id, event);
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
    'active': 'success',
    'damaged': 'secondary',
    'under_repair': 'secondary',
    'demolished': 'secondary'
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
