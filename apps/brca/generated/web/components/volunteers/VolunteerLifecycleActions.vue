<!-- Generated: components/volunteers/VolunteerLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="volunteer.status"
        :severity="getStatusSeverity(volunteer.status)"
        :class="`status-${volunteer.status}`"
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
import { useVolunteers } from '../../composables/useVolunteers';
import type { Volunteer } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  volunteer: Volunteer;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useVolunteers();

const transitions = [
  {
    "from": "applied",
    "to": "background_check_pending",
    "condition": "Background check initiated"
  },
  {
    "from": "background_check_pending",
    "to": "training",
    "condition": "background_check_status = 'cleared'"
  },
  {
    "from": "training",
    "to": "active",
    "condition": "required_training_complete = true AND placement assigned",
    "action": "Send welcome letter, issue volunteer badge"
  },
  {
    "from": "active",
    "to": "inactive_temporary",
    "condition": "Temporary leave requested"
  },
  {
    "from": "inactive_temporary",
    "to": "active",
    "condition": "Volunteer ready to resume"
  },
  {
    "from": "active",
    "to": "completed",
    "condition": "Service term complete (e.g., SCSEP training period finished)",
    "action": "Certificate of completion, exit survey"
  },
  {
    "from": "active",
    "to": "withdrawn",
    "condition": "Volunteer chooses to leave",
    "action": "Exit interview, thank you letter"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.volunteer.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.volunteer.id, event);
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
    'background_check_pending': 'secondary',
    'training': 'secondary',
    'active': 'success',
    'inactive_temporary': 'secondary',
    'inactive_medical_leave': 'secondary',
    'completed': 'success',
    'withdrawn': 'secondary',
    'terminated': 'secondary'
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
