<!-- Program Card - Displays a single program determination -->
<template>
  <div class="program-card">
    <div class="card-header">
      <Tag
        :value="program.program_name"
        :class="['program-tag', `status-${status}`]"
      />
      <Tag :value="formatCategory(program.category)" severity="secondary" class="category-tag" />
    </div>

    <div class="card-body">
      <!-- Categorical Eligibility Badge -->
      <div v-if="program.categorical_basis" class="categorical-badge">
        <i class="pi pi-star-fill"></i>
        <span>Categorically eligible: {{ formatBasis(program.categorical_basis) }}</span>
      </div>

      <!-- Reasons -->
      <div class="reasons-section">
        <h5>{{ status === 'eligible' ? 'Why Eligible' : status === 'conditional' ? 'Conditions' : 'Why Not Eligible' }}</h5>
        <ul class="reasons-list">
          <li v-for="(reason, idx) in program.reasons" :key="idx">
            {{ reason }}
          </li>
        </ul>
      </div>

      <!-- Rule Details (Expandable) -->
      <div v-if="program.rule_details && program.rule_details.length > 0" class="rules-section">
        <Button
          :label="showRules ? 'Hide Rule Details' : 'Show Rule Details'"
          :icon="showRules ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
          text
          size="small"
          @click="showRules = !showRules"
        />

        <Transition name="slide">
          <div v-if="showRules" class="rules-table">
            <DataTable :value="program.rule_details" size="small" stripedRows>
              <Column field="rule_name" header="Rule">
                <template #body="slotProps">
                  <div class="rule-name-cell">
                    <i :class="slotProps.data.passed ? 'pi pi-check text-green-500' : 'pi pi-times text-red-500'"></i>
                    <span>{{ slotProps.data.rule_name }}</span>
                  </div>
                </template>
              </Column>
              <Column field="actual_value" header="Actual">
                <template #body="slotProps">
                  {{ formatValue(slotProps.data.actual_value) }}
                </template>
              </Column>
              <Column field="required_value" header="Required">
                <template #body="slotProps">
                  {{ formatValue(slotProps.data.required_value) }}
                </template>
              </Column>
            </DataTable>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import type { ProgramDetermination } from '../../composables/useEligibility.js';

const props = defineProps<{
  program: ProgramDetermination;
  status: 'eligible' | 'conditional' | 'not_eligible';
}>();

const showRules = ref(false);

const formatBasis = (basis: string): string => {
  return basis.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

const formatCategory = (category: string): string => {
  const categoryMap: Record<string, string> = {
    'early_childhood': 'Early Childhood',
    'energy': 'Energy',
    'housing': 'Housing',
    'senior_services': 'Senior Services',
    'case_management': 'Case Management',
    'volunteer': 'Volunteer',
  };
  return categoryMap[category] || category.replace(/_/g, ' ');
};

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
};
</script>

<style scoped>
.program-card {
  background: var(--surface-card);
  border-radius: 8px;
  border: 1px solid var(--surface-border);
  overflow: hidden;
  transition: box-shadow 0.2s;
}

.program-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--surface-ground);
  gap: 0.75rem;
}

.program-tag {
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.5rem 0.75rem;
}

.program-tag.status-eligible {
  background: var(--green-500) !important;
  color: white !important;
}

.program-tag.status-conditional {
  background: var(--yellow-500) !important;
  color: var(--yellow-900) !important;
}

.program-tag.status-not_eligible {
  background: var(--red-500) !important;
  color: white !important;
}

.category-tag {
  font-size: 0.75rem;
  flex-shrink: 0;
}

.card-body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.categorical-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: var(--yellow-100);
  color: var(--yellow-700);
  border-radius: 4px;
  font-size: 0.875rem;
}

.categorical-badge i {
  color: var(--yellow-500);
}

.reasons-section h5 {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-color-secondary);
}

.reasons-list {
  margin: 0;
  padding-left: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.reasons-list li {
  font-size: 0.875rem;
  color: var(--text-color);
}

.rules-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rules-table {
  overflow: hidden;
}

.rule-name-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
