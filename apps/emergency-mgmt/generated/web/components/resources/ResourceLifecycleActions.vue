<!-- Generated: components/resources/ResourceLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="resource.status"
        :severity="getStatusSeverity(resource.status)"
        :class="`status-${resource.status}`"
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
import { useResources } from '../../composables/useResources';
import type { Resource } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  resource: Resource;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useResources();

const transitions = [
  {
    "from": "available",
    "to": "assigned"
  },
  {
    "from": "assigned",
    "to": "in_use"
  },
  {
    "from": "in_use",
    "to": "assigned"
  },
  {
    "from": "in_use",
    "to": "maintenance"
  },
  {
    "from": "assigned",
    "to": "maintenance"
  },
  {
    "from": "maintenance",
    "to": "available"
  },
  {
    "from": "available",
    "to": "retired"
  },
  {
    "from": "assigned",
    "to": "retired"
  },
  {
    "from": "in_use",
    "to": "retired"
  },
  {
    "from": "maintenance",
    "to": "retired"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.resource.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.resource.id, event);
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
    'available': 'secondary',
    'assigned': 'warning',
    'in_use': 'secondary',
    'maintenance': 'secondary',
    'retired': 'secondary'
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
