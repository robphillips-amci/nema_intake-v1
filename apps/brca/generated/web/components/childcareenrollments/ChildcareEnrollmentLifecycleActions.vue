<!-- Generated: components/childcareenrollments/ChildcareEnrollmentLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="childcareenrollment.status"
        :severity="getStatusSeverity(childcareenrollment.status)"
        :class="`status-${childcareenrollment.status}`"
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
import { useChildcareEnrollments } from '../../composables/useChildcareEnrollments';
import type { ChildcareEnrollment } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  childcareenrollment: ChildcareEnrollment;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useChildcareEnrollments();

const transitions = [
  {
    "from": "waitlisted",
    "to": "enrolled",
    "condition": "Slot available in appropriate classroom"
  },
  {
    "from": "enrolled",
    "to": "active",
    "condition": "health_requirements_met.immunizations_current = true AND health_requirements_met.physical_exam_completed = true AND first_day_attended",
    "action": "Begin tracking attendance and meals"
  },
  {
    "from": "active",
    "to": "inactive_summer_break",
    "condition": "Program follows school year calendar"
  },
  {
    "from": "inactive_summer_break",
    "to": "active",
    "condition": "New program year begins"
  },
  {
    "from": "active",
    "to": "completed",
    "condition": "Child ages out or transitions to kindergarten",
    "action": "Generate completion certificate, kindergarten transition records"
  },
  {
    "from": "active",
    "to": "withdrawn",
    "condition": "Family requests withdrawal",
    "action": "Exit interview, document reason"
  },
  {
    "from": "active",
    "to": "terminated",
    "condition": "Supervisor approval required",
    "action": "Send formal termination notice, document reason"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.childcareenrollment.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.childcareenrollment.id, event);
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
    'waitlisted': 'secondary',
    'enrolled': 'secondary',
    'active': 'success',
    'inactive_summer_break': 'secondary',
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
