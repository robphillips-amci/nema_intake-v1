<!-- Generated: components/projectworksheets/ProjectWorksheetLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="projectworksheet.status"
        :severity="getStatusSeverity(projectworksheet.status)"
        :class="`status-${projectworksheet.status}`"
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
import { useProjectWorksheets } from '../../composables/useProjectWorksheets';
import type { ProjectWorksheet } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  projectworksheet: ProjectWorksheet;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useProjectWorksheets();

const transitions = [
  {
    "from": "draft",
    "to": "ready_for_review"
  },
  {
    "from": "ready_for_review",
    "to": "draft"
  },
  {
    "from": "ready_for_review",
    "to": "submitted_to_fema"
  },
  {
    "from": "submitted_to_fema",
    "to": "under_fema_review"
  },
  {
    "from": "under_fema_review",
    "to": "ready_for_review"
  },
  {
    "from": "under_fema_review",
    "to": "obligated"
  },
  {
    "from": "obligated",
    "to": "in_progress"
  },
  {
    "from": "in_progress",
    "to": "completed"
  },
  {
    "from": "completed",
    "to": "closed"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.projectworksheet.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.projectworksheet.id, event);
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
    'ready_for_review': 'secondary',
    'submitted_to_fema': 'secondary',
    'under_fema_review': 'secondary',
    'obligated': 'secondary',
    'in_progress': 'warning',
    'completed': 'success',
    'closed': 'success'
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
