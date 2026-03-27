<!-- Generated: components/referrals/ReferralLifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="referral.status"
        :severity="getStatusSeverity(referral.status)"
        :class="`status-${referral.status}`"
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
import { useReferrals } from '../../composables/useReferrals';
import type { Referral } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  referral: Referral;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = useReferrals();

const transitions = [
  {
    "from": "pending",
    "to": "contacted_agency",
    "condition": "Staff made warm handoff or sent referral"
  },
  {
    "from": "pending",
    "to": "family_contacted_agency",
    "condition": "Family self-referred using info provided"
  },
  {
    "from": "contacted_agency",
    "to": "appointment_scheduled",
    "condition": "appointment_date IS NOT NULL"
  },
  {
    "from": "family_contacted_agency",
    "to": "appointment_scheduled",
    "condition": "appointment_date IS NOT NULL"
  },
  {
    "from": "appointment_scheduled",
    "to": "services_received",
    "condition": "services_received = true"
  },
  {
    "from": "appointment_scheduled",
    "to": "agency_unable_to_serve",
    "condition": "Agency unable to help after assessment"
  }
];

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.referral.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(`Are you sure you want to ${formatTransitionLabel(event).toLowerCase()}?`)) {
    return;
  }

  try {
    await transition(props.referral.id, event);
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
    'pending': 'warning',
    'contacted_agency': 'secondary',
    'family_contacted_agency': 'secondary',
    'appointment_scheduled': 'secondary',
    'services_received': 'secondary',
    'declined_by_family': 'secondary',
    'agency_unable_to_serve': 'secondary',
    'no_follow_up': 'secondary'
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
