<!-- Eligibility Checker - Main component for running eligibility checks -->
<template>
  <div class="eligibility-checker">
    <Card>
      <template #title>
        <div class="card-title">
          <i class="pi pi-check-circle"></i>
          Eligibility Check
        </div>
      </template>
      <template #content>
        <div class="checker-form">
          <!-- Household Selection -->
          <div class="form-section">
            <h4>1. Select Household</h4>
            <Dropdown
              v-model="selectedHousehold"
              :options="households"
              optionLabel="household_number"
              optionValue="id"
              placeholder="Select a household"
              class="w-full"
              :loading="loadingHouseholds"
              filter
              filterPlaceholder="Search households..."
              @change="onHouseholdChange"
            >
              <template #option="slotProps">
                <div class="household-option">
                  <span class="household-number">{{ slotProps.option.household_number }}</span>
                  <span class="household-info">
                    {{ slotProps.option.county }} | Size: {{ slotProps.option.household_size }}
                  </span>
                </div>
              </template>
            </Dropdown>

            <!-- Household Summary -->
            <div v-if="householdDetails" class="household-summary">
              <div class="summary-grid">
                <div class="summary-item">
                  <label>County</label>
                  <span>{{ householdDetails.county }}</span>
                </div>
                <div class="summary-item">
                  <label>Household Size</label>
                  <span>{{ householdDetails.household_size }}</span>
                </div>
                <div class="summary-item">
                  <label>Annual Income</label>
                  <span>${{ formatNumber(householdDetails.total_annual_income) }}</span>
                </div>
                <div class="summary-item">
                  <label>Benefits</label>
                  <div class="benefit-tags">
                    <Tag v-if="householdDetails.receives_snap" value="SNAP" severity="info" />
                    <Tag v-if="householdDetails.receives_tanf" value="TANF" severity="info" />
                    <Tag v-if="householdDetails.receives_ssi" value="SSI" severity="info" />
                    <Tag v-if="householdDetails.homeless" value="Homeless" severity="warning" />
                    <span v-if="!hasAnyBenefits" class="no-benefits">None</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Person Selection -->
          <div v-if="selectedHousehold && persons.length > 0" class="form-section">
            <h4>2. Select Family Members (Optional)</h4>
            <p class="section-help">
              Select specific people to check person-level programs (Head Start, Early Head Start, etc.)
            </p>
            <div class="person-checkboxes">
              <div v-for="person in persons" :key="person.id" class="person-checkbox">
                <Checkbox
                  v-model="selectedPersons"
                  :inputId="person.id"
                  :value="person.id"
                />
                <label :for="person.id" class="person-label">
                  <span class="person-name">{{ person.first_name }} {{ person.last_name }}</span>
                  <span class="person-info">
                    Age: {{ calculateAge(person.date_of_birth) }} |
                    {{ formatRelationship(person.relationship_to_head) }}
                  </span>
                </label>
              </div>
            </div>
            <Button
              v-if="persons.length > 0"
              :label="selectedPersons.length === persons.length ? 'Deselect All' : 'Select All'"
              text
              size="small"
              @click="toggleAllPersons"
            />
          </div>

          <!-- Action Buttons -->
          <div class="form-actions">
            <Button
              label="Preview Eligibility"
              icon="pi pi-eye"
              :loading="loading"
              :disabled="!selectedHousehold"
              @click="handlePreview"
            />
            <Button
              label="Check & Save"
              icon="pi pi-check"
              severity="success"
              :loading="loading"
              :disabled="!selectedHousehold"
              @click="handleCheckAndSave"
            />
          </div>
        </div>
      </template>
    </Card>

    <!-- Results -->
    <EligibilityResults
      v-if="result"
      :result="result"
      @close="clearResults"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import Card from 'primevue/card';
import Dropdown from 'primevue/dropdown';
import Checkbox from 'primevue/checkbox';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { useHouseholds } from '../../../../generated/web/composables/useHouseholds.js';
import { useEligibility } from '../../composables/useEligibility.js';
import EligibilityResults from './EligibilityResults.vue';
import { apiClient } from '../../../../generated/web/composables/useApiClient.js';

interface Person {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  relationship_to_head: string;
}

interface Household {
  id: string;
  household_number: string;
  county: string;
  household_size: number;
  total_annual_income: number;
  receives_snap: boolean;
  receives_tanf: boolean;
  receives_ssi: boolean;
  homeless: boolean;
}

const { fetchAll: fetchHouseholds, loading: loadingHouseholds } = useHouseholds();
const { loading, result, previewEligibility, checkEligibility, clearResults } = useEligibility();

const households = ref<Household[]>([]);
const selectedHousehold = ref<string | null>(null);
const householdDetails = ref<Household | null>(null);
const persons = ref<Person[]>([]);
const selectedPersons = ref<string[]>([]);

const hasAnyBenefits = computed(() => {
  if (!householdDetails.value) return false;
  return (
    householdDetails.value.receives_snap ||
    householdDetails.value.receives_tanf ||
    householdDetails.value.receives_ssi ||
    householdDetails.value.homeless
  );
});

const formatNumber = (value: unknown): string => {
  const num = Number(value) || 0;
  return num.toLocaleString();
};

const calculateAge = (dob: string): number => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const formatRelationship = (rel: string): string => {
  return rel.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

const loadHouseholds = async () => {
  try {
    const response = await fetchHouseholds({ status: 'active' });
    households.value = response.data;
  } catch (err) {
    console.error('Failed to load households:', err);
  }
};

const loadPersons = async (householdId: string) => {
  try {
    // Note: In a real app, you'd have a proper API endpoint to fetch persons by household
    // For now, we'll fetch all persons and filter (or use a query param if supported)
    const response = await apiClient.get('/api/people', {
      params: { household_id: householdId }
    });
    persons.value = response.data.data || [];
    selectedPersons.value = [];
  } catch (err) {
    console.error('Failed to load persons:', err);
    persons.value = [];
  }
};

const onHouseholdChange = async () => {
  if (selectedHousehold.value) {
    const household = households.value.find(h => h.id === selectedHousehold.value);
    householdDetails.value = household || null;
    await loadPersons(selectedHousehold.value);
  } else {
    householdDetails.value = null;
    persons.value = [];
    selectedPersons.value = [];
  }
  clearResults();
};

const toggleAllPersons = () => {
  if (selectedPersons.value.length === persons.value.length) {
    selectedPersons.value = [];
  } else {
    selectedPersons.value = persons.value.map(p => p.id);
  }
};

const handlePreview = async () => {
  if (!selectedHousehold.value) return;
  await previewEligibility(
    selectedHousehold.value,
    selectedPersons.value.length > 0 ? selectedPersons.value : undefined
  );
};

const handleCheckAndSave = async () => {
  if (!selectedHousehold.value) return;
  await checkEligibility(
    selectedHousehold.value,
    selectedPersons.value.length > 0 ? selectedPersons.value : undefined,
    true
  );
};

onMounted(() => {
  loadHouseholds();
});
</script>

<style scoped>
.eligibility-checker {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-title i {
  color: var(--primary-color);
}

.checker-form {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.form-section h4 {
  margin: 0;
  color: var(--text-color);
}

.section-help {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.household-option {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.household-number {
  font-weight: 600;
}

.household-info {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.household-summary {
  background: var(--surface-ground);
  border-radius: 8px;
  padding: 1rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.summary-item label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-color-secondary);
}

.summary-item span {
  font-size: 1rem;
}

.benefit-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.no-benefits {
  color: var(--text-color-secondary);
  font-style: italic;
}

.person-checkboxes {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.person-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.person-label {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  cursor: pointer;
}

.person-name {
  font-weight: 500;
}

.person-info {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid var(--surface-border);
}
</style>
