<!-- Eligibility Results - Component for displaying eligibility check results -->
<template>
  <div class="eligibility-results">
    <!-- Header Summary -->
    <Card class="results-header">
      <template #content>
        <div class="header-content">
          <div class="header-info">
            <h2>Eligibility Results</h2>
            <p class="evaluated-at">
              Evaluated: {{ formatDateTime(result.evaluated_at) }}
            </p>
          </div>
          <div class="header-stats">
            <div class="stat eligible">
              <span class="stat-value">{{ totalEligible }}</span>
              <span class="stat-label">Eligible</span>
            </div>
            <div class="stat conditional">
              <span class="stat-value">{{ totalConditional }}</span>
              <span class="stat-label">Conditional</span>
            </div>
            <div class="stat not-eligible">
              <span class="stat-value">{{ totalNotEligible }}</span>
              <span class="stat-label">Not Eligible</span>
            </div>
          </div>
          <Button
            icon="pi pi-times"
            text
            rounded
            @click="$emit('close')"
          />
        </div>
      </template>
    </Card>

    <!-- Household Info -->
    <Card>
      <template #title>
        <div class="section-title">
          <i class="pi pi-home"></i>
          Household: {{ result.household.household_number }}
        </div>
      </template>
      <template #content>
        <div class="household-info-grid">
          <div class="info-item">
            <label>County</label>
            <span>{{ result.household.county }}</span>
          </div>
          <div class="info-item">
            <label>Size</label>
            <span>{{ result.household.household_size }} members</span>
          </div>
          <div class="info-item">
            <label>Annual Income</label>
            <span>${{ formatNumber(result.household.total_annual_income) }}</span>
          </div>
          <div class="info-item">
            <label>Income as % FPL</label>
            <Tag
              :value="`${result.household.income_as_fpl_percent}%`"
              :severity="getFplSeverity(result.household.income_as_fpl_percent)"
            />
          </div>
        </div>
      </template>
    </Card>

    <!-- Household Programs -->
    <Card>
      <template #title>
        <div class="section-title">
          <i class="pi pi-building"></i>
          Household-Level Programs
        </div>
      </template>
      <template #content>
        <TabView>
          <TabPanel>
            <template #header>
              <span class="tab-header eligible">
                <i class="pi pi-check-circle"></i>
                Eligible ({{ result.household_programs.eligible.length }})
              </span>
            </template>
            <div class="programs-grid">
              <ProgramCard
                v-for="program in result.household_programs.eligible"
                :key="program.program_code"
                :program="program"
                status="eligible"
              />
              <div v-if="result.household_programs.eligible.length === 0" class="no-programs">
                No eligible household programs
              </div>
            </div>
          </TabPanel>

          <TabPanel>
            <template #header>
              <span class="tab-header conditional">
                <i class="pi pi-exclamation-circle"></i>
                Conditional ({{ result.household_programs.conditionally_eligible.length }})
              </span>
            </template>
            <div class="programs-grid">
              <ProgramCard
                v-for="program in result.household_programs.conditionally_eligible"
                :key="program.program_code"
                :program="program"
                status="conditional"
              />
              <div v-if="result.household_programs.conditionally_eligible.length === 0" class="no-programs">
                No conditionally eligible household programs
              </div>
            </div>
          </TabPanel>

          <TabPanel>
            <template #header>
              <span class="tab-header not-eligible">
                <i class="pi pi-times-circle"></i>
                Not Eligible ({{ result.household_programs.not_eligible.length }})
              </span>
            </template>
            <div class="programs-grid">
              <ProgramCard
                v-for="program in result.household_programs.not_eligible"
                :key="program.program_code"
                :program="program"
                status="not_eligible"
              />
              <div v-if="result.household_programs.not_eligible.length === 0" class="no-programs">
                No ineligible household programs
              </div>
            </div>
          </TabPanel>
        </TabView>
      </template>
    </Card>

    <!-- Person Results -->
    <Card v-if="result.person_results.length > 0">
      <template #title>
        <div class="section-title">
          <i class="pi pi-users"></i>
          Person-Level Programs
        </div>
      </template>
      <template #content>
        <Accordion :multiple="true">
          <AccordionTab
            v-for="person in result.person_results"
            :key="person.person_id"
          >
            <template #header>
              <div class="person-header">
                <div class="person-info">
                  <span class="person-name">{{ person.person_name }}</span>
                  <span class="person-age">Age {{ person.age }}</span>
                </div>
                <div class="person-stats">
                  <Tag
                    v-if="person.summary.eligible_count > 0"
                    :value="`${person.summary.eligible_count} eligible`"
                    severity="success"
                  />
                  <Tag
                    v-if="person.summary.conditional_count > 0"
                    :value="`${person.summary.conditional_count} conditional`"
                    severity="warning"
                  />
                  <Tag
                    v-if="person.summary.not_eligible_count > 0"
                    :value="`${person.summary.not_eligible_count} not eligible`"
                    severity="danger"
                  />
                </div>
              </div>
            </template>

            <TabView>
              <TabPanel v-if="person.eligible.length > 0">
                <template #header>
                  <span class="tab-header eligible">
                    <i class="pi pi-check-circle"></i>
                    Eligible ({{ person.eligible.length }})
                  </span>
                </template>
                <div class="programs-grid">
                  <ProgramCard
                    v-for="program in person.eligible"
                    :key="program.program_code"
                    :program="program"
                    status="eligible"
                  />
                </div>
              </TabPanel>

              <TabPanel v-if="person.conditionally_eligible.length > 0">
                <template #header>
                  <span class="tab-header conditional">
                    <i class="pi pi-exclamation-circle"></i>
                    Conditional ({{ person.conditionally_eligible.length }})
                  </span>
                </template>
                <div class="programs-grid">
                  <ProgramCard
                    v-for="program in person.conditionally_eligible"
                    :key="program.program_code"
                    :program="program"
                    status="conditional"
                  />
                </div>
              </TabPanel>

              <TabPanel v-if="person.not_eligible.length > 0">
                <template #header>
                  <span class="tab-header not-eligible">
                    <i class="pi pi-times-circle"></i>
                    Not Eligible ({{ person.not_eligible.length }})
                  </span>
                </template>
                <div class="programs-grid">
                  <ProgramCard
                    v-for="program in person.not_eligible"
                    :key="program.program_code"
                    :program="program"
                    status="not_eligible"
                  />
                </div>
              </TabPanel>
            </TabView>
          </AccordionTab>
        </Accordion>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import TabView from 'primevue/tabview';
import TabPanel from 'primevue/tabpanel';
import Accordion from 'primevue/accordion';
import AccordionTab from 'primevue/accordiontab';
import ProgramCard from './ProgramCard.vue';
import type { EligibilityResponse } from '../../composables/useEligibility.js';

const props = defineProps<{
  result: EligibilityResponse;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const totalEligible = computed(() => {
  let count = props.result.household_programs.eligible.length;
  for (const person of props.result.person_results) {
    count += person.eligible.length;
  }
  return count;
});

const totalConditional = computed(() => {
  let count = props.result.household_programs.conditionally_eligible.length;
  for (const person of props.result.person_results) {
    count += person.conditionally_eligible.length;
  }
  return count;
});

const totalNotEligible = computed(() => {
  let count = props.result.household_programs.not_eligible.length;
  for (const person of props.result.person_results) {
    count += person.not_eligible.length;
  }
  return count;
});

const formatDateTime = (dateStr: string): string => {
  return new Date(dateStr).toLocaleString();
};

const formatNumber = (value: unknown): string => {
  const num = Number(value) || 0;
  return num.toLocaleString();
};

const getFplSeverity = (percent: number): string => {
  if (percent <= 100) return 'success';
  if (percent <= 150) return 'info';
  if (percent <= 200) return 'warning';
  return 'danger';
};
</script>

<style scoped>
.eligibility-results {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.results-header :deep(.p-card-content) {
  padding: 0.5rem 0;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.header-info h2 {
  margin: 0;
  font-size: 1.25rem;
}

.evaluated-at {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.header-stats {
  display: flex;
  gap: 1.5rem;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  min-width: 80px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
}

.stat-label {
  font-size: 0.75rem;
  text-transform: uppercase;
}

.stat.eligible {
  background: var(--green-50);
  color: var(--green-700);
}

.stat.conditional {
  background: var(--yellow-50);
  color: var(--yellow-700);
}

.stat.not-eligible {
  background: var(--red-50);
  color: var(--red-700);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-title i {
  color: var(--primary-color);
}

.household-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-item label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-color-secondary);
}

.programs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1rem;
  padding: 1rem 0;
}

.no-programs {
  color: var(--text-color-secondary);
  font-style: italic;
  padding: 2rem;
  text-align: center;
}

.tab-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tab-header.eligible i {
  color: var(--green-500);
}

.tab-header.conditional i {
  color: var(--yellow-500);
}

.tab-header.not-eligible i {
  color: var(--red-500);
}

.person-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 1rem;
}

.person-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.person-name {
  font-weight: 600;
}

.person-age {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.person-stats {
  display: flex;
  gap: 0.5rem;
}
</style>
