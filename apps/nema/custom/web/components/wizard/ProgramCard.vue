<template>
  <div class="program-card" :class="[status, { collapsed }]">
    <div class="card-header">
      <div class="program-icon">
        <i :class="programIcon"></i>
      </div>
      <div class="program-info">
        <h4>{{ program.name }}</h4>
        <span class="program-agency">{{ program.administering_agency || formatProgramType(program.program_type) }}</span>
      </div>
      <div class="status-badge" :class="status">
        {{ statusLabel }}
      </div>
    </div>

    <div v-if="!collapsed" class="card-body">
      <p class="description">{{ program.description }}</p>

      <div v-if="program.max_benefit_amount" class="benefit-amount">
        <span class="label">Maximum Benefit:</span>
        <span class="amount">{{ formatCurrency(program.max_benefit_amount) }}</span>
      </div>

      <div v-if="program.eligibility_reasons?.length" class="reasons">
        <template v-if="status === 'eligible'">
          <span class="reasons-label success">Why you qualify:</span>
        </template>
        <template v-else-if="status === 'may_qualify'">
          <span class="reasons-label warning">Additional info needed:</span>
        </template>
        <template v-else>
          <span class="reasons-label">Why you don't qualify:</span>
        </template>
        <ul>
          <li v-for="(reason, index) in program.eligibility_reasons" :key="index">
            {{ reason }}
          </li>
        </ul>
      </div>
    </div>

    <div v-if="!collapsed && status !== 'not_eligible'" class="card-footer">
      <Button
        v-if="status === 'eligible'"
        :label="applyLabel"
        :icon="program.program_type === 'federal' ? 'pi pi-external-link' : 'pi pi-arrow-right'"
        size="small"
        @click="$emit('apply', program)"
      />
      <Button
        v-else-if="status === 'may_qualify'"
        label="Learn More"
        icon="pi pi-info-circle"
        size="small"
        severity="secondary"
        @click="$emit('apply', program)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Button from 'primevue/button';

interface Program {
  id: string;
  name: string;
  description: string;
  program_type: string;
  administering_agency?: string;
  max_benefit_amount?: number;
  application_url?: string;
  eligibility_status: 'eligible' | 'may_qualify' | 'not_eligible';
  eligibility_reasons?: string[];
}

const props = defineProps<{
  program: Program;
  status: 'eligible' | 'may_qualify' | 'not_eligible';
  collapsed?: boolean;
}>();

defineEmits<{
  (e: 'apply', program: Program): void;
}>();

const programIcon = computed(() => {
  switch (props.program.program_type) {
    case 'federal':
      return 'pi pi-building';
    case 'state':
      return 'pi pi-flag';
    case 'nonprofit':
      return 'pi pi-heart';
    case 'local':
      return 'pi pi-map-marker';
    default:
      return 'pi pi-dollar';
  }
});

const statusLabel = computed(() => {
  switch (props.status) {
    case 'eligible':
      return 'Eligible';
    case 'may_qualify':
      return 'May Qualify';
    case 'not_eligible':
      return 'Not Eligible';
    default:
      return '';
  }
});

const applyLabel = computed(() => {
  if (props.program.program_type === 'federal') {
    return 'Apply on FEMA.gov';
  }
  return 'Apply Now';
});

const formatProgramType = (type: string) => {
  const types: Record<string, string> = {
    fema_ihp_housing: 'Federal - FEMA',
    fema_ihp_ona: 'Federal - FEMA',
    sba_disaster_loan: 'Federal - SBA',
    state_grant: 'State Program',
    red_cross: 'American Red Cross',
    crisis_counseling: 'Federal/State Partnership',
    federal: 'Federal Program',
    state: 'State Program',
    nonprofit: 'Nonprofit',
    local: 'Local Program',
  };
  return types[type] || type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
</script>

<style scoped>
.program-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s;
}

.program-card:hover:not(.collapsed) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.program-card.eligible {
  border-color: #22c55e;
}

.program-card.may_qualify {
  border-color: #eab308;
}

.program-card.not_eligible {
  border-color: #e2e8f0;
}

.program-card.collapsed {
  opacity: 0.6;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.program-card.eligible .card-header {
  background: #f0fdf4;
}

.program-card.may_qualify .card-header {
  background: #fefce8;
}

.program-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.program-card.eligible .program-icon {
  color: #166534;
  border-color: #22c55e;
}

.program-card.may_qualify .program-icon {
  color: #854d0e;
  border-color: #eab308;
}

.program-info {
  flex: 1;
}

.program-info h4 {
  margin: 0;
  font-size: 1rem;
  color: #1e293b;
}

.program-type {
  font-size: 0.75rem;
  color: #64748b;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.eligible {
  background: #dcfce7;
  color: #166534;
}

.status-badge.may_qualify {
  background: #fef9c3;
  color: #854d0e;
}

.status-badge.not_eligible {
  background: #f1f5f9;
  color: #64748b;
}

.card-body {
  padding: 1rem;
}

.description {
  margin: 0 0 1rem 0;
  color: #334155;
  font-size: 0.875rem;
  line-height: 1.5;
}

.benefit-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.benefit-amount .label {
  font-size: 0.875rem;
  color: #64748b;
}

.benefit-amount .amount {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e3a5f;
}

.reasons {
  font-size: 0.875rem;
}

.reasons-label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #64748b;
}

.reasons-label.success {
  color: #166534;
}

.reasons-label.warning {
  color: #854d0e;
}

.reasons ul {
  margin: 0;
  padding-left: 1.25rem;
}

.reasons li {
  color: #334155;
  margin-bottom: 0.25rem;
}

.card-footer {
  padding: 1rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
}
</style>
