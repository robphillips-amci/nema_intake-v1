<!-- Generated: components/responders/ResponderLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="responder.status"
        :severity="getStatusSeverity(responder.status)"
        :class="`status-${responder.status}`"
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
import { useResponders } from '../../composables/useResponders';
import type { Responder } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  responder: Responder;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useResponders();

const transitions = [
  {
    "from": "active",
    "to": "on_leave",
    "on": "request_leave"
  },
  {
    "from": "on_leave",
    "to": "active",
    "on": "return_from_leave"
  },
  {
    "from": "active",
    "to": "inactive",
    "on": "deactivate"
  },
  {
    "from": "on_leave",
    "to": "inactive",
    "on": "deactivate"
  },
  {
    "from": "inactive",
    "to": "active",
    "on": "reactivate"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.responder.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.responder.id, event);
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
    'on_leave': 'secondary',
    'inactive': 'secondary'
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
