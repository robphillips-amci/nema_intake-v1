<!-- Generated: components/households/HouseholdDetail.vue -->
<template>
  <div v-if="household" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ household.household_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/households/${household.id}/edit`)"
        />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          @click="handleDelete"
          :loading="loading"
        />
      </div>
    </div>

    <div class="detail-grid">
      <Card class="detail-card full-width">
        <template #title>Details</template>
        <template #content>
          <div class="detail-fields-grid">
            <div class="detail-field">
              <label>Household Number</label>
              <span>{{ household.household_number }}</span>
            </div>

            <div class="detail-field">
              <label>Primary Address</label>
              <span>{{ household.primary_address }}</span>
            </div>

            <div class="detail-field">
              <label>Mailing Address</label>
              <span>{{ household.mailing_address }}</span>
            </div>

            <div class="detail-field">
              <label>Phone Primary</label>
              <span>{{ household.phone_primary }}</span>
            </div>

            <div class="detail-field">
              <label>Phone Secondary</label>
              <span>{{ household.phone_secondary }}</span>
            </div>

            <div class="detail-field">
              <label>Email</label>
              <span>{{ household.email }}</span>
            </div>

            <div class="detail-field">
              <label>Preferred Contact Method</label>
              <Tag :value="household.preferred_contact_method" />
            </div>

            <div class="detail-field">
              <label>Preferred Language</label>
              <Tag :value="household.preferred_language" />
            </div>

            <div class="detail-field">
              <label>Other Language</label>
              <span>{{ household.other_language }}</span>
            </div>

            <div class="detail-field">
              <label>Household Size</label>
              <span>{{ household.household_size }}</span>
            </div>

            <div class="detail-field">
              <label>Total Annual Income</label>
              <span>{{ household.total_annual_income }}</span>
            </div>

            <div class="detail-field">
              <label>Income Verified Date</label>
              <span>{{ new Date(household.income_verified_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Income Verification Expiry</label>
              <span>{{ new Date(household.income_verification_expiry).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>County</label>
              <span>{{ household.county }}</span>
            </div>

            <div class="detail-field">
              <label>Homeless</label>
              <Tag :value="household.homeless ? 'Yes' : 'No'" :severity="household.homeless ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Veteran Household</label>
              <Tag :value="household.veteran_household ? 'Yes' : 'No'" :severity="household.veteran_household ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Receives Snap</label>
              <Tag :value="household.receives_snap ? 'Yes' : 'No'" :severity="household.receives_snap ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Receives Tanf</label>
              <Tag :value="household.receives_tanf ? 'Yes' : 'No'" :severity="household.receives_tanf ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Receives Ssi</label>
              <Tag :value="household.receives_ssi ? 'Yes' : 'No'" :severity="household.receives_ssi ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Consent Share Information</label>
              <Tag :value="household.consent_share_information ? 'Yes' : 'No'" :severity="household.consent_share_information ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Consent Date</label>
              <span>{{ new Date(household.consent_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="household.status" />
            </div>
          </div>
        </template>
      </Card>

      <!-- Household Members Section -->
      <Card class="detail-card full-width">
        <template #title>
          <div class="card-title-with-action">
            <span>Household Members</span>
            <Button
              label="Add Member"
              icon="pi pi-plus"
              size="small"
              @click="router.push(`/people/new?household_id=${household.id}`)"
            />
          </div>
        </template>
        <template #content>
          <div v-if="membersLoading" class="loading-inline">
            <i class="pi pi-spin pi-spinner"></i>
            <span>Loading members...</span>
          </div>
          <div v-else-if="members.length === 0" class="no-data">
            <p>No members linked to this household yet.</p>
            <Button
              label="Add First Member"
              icon="pi pi-user-plus"
              @click="router.push(`/people/new?household_id=${household.id}`)"
            />
          </div>
          <DataTable v-else :value="members" :rows="10" stripedRows>
            <Column field="first_name" header="First Name" />
            <Column field="last_name" header="Last Name" />
            <Column field="relationship_to_head" header="Relationship">
              <template #body="{ data }">
                <Tag :value="formatRelationship(data.relationship_to_head)" />
              </template>
            </Column>
            <Column field="date_of_birth" header="Date of Birth">
              <template #body="{ data }">
                {{ formatDateDisplay(data.date_of_birth) }}
              </template>
            </Column>
            <Column field="age" header="Age" style="width: 70px">
              <template #body="{ data }">
                {{ data.age }}
              </template>
            </Column>
            <Column header="Actions">
              <template #body="{ data }">
                <Button
                  icon="pi pi-eye"
                  text
                  size="small"
                  @click="router.push(`/people/${data.id}`)"
                />
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <!-- Eligibility Check Section -->
      <Card class="detail-card full-width">
        <template #title>
          <div class="card-title-with-action">
            <span>Eligibility Check</span>
            <Button
              label="Check Eligibility"
              icon="pi pi-check-circle"
              :loading="eligibilityLoading"
              @click="checkEligibility"
              :disabled="members.length === 0"
            />
          </div>
        </template>
        <template #content>
          <div v-if="!eligibilityResult" class="no-data">
            <p>Click "Check Eligibility" to determine program eligibility for this household and its members.</p>
          </div>
          <div v-else class="eligibility-results">
            <!-- Summary -->
            <div class="eligibility-summary">
              <div class="summary-group">
                <div class="summary-group-label">Household Programs</div>
                <div class="summary-items">
                  <div class="summary-item success">
                    <span class="count">{{ eligibilityResult.summary.household_eligible_programs }}</span>
                    <span class="label">Eligible</span>
                  </div>
                  <div class="summary-item warning">
                    <span class="count">{{ eligibilityResult.summary.household_conditional_programs }}</span>
                    <span class="label">Conditional</span>
                  </div>
                  <div class="summary-item danger">
                    <span class="count">{{ eligibilityResult.summary.household_not_eligible_programs }}</span>
                    <span class="label">Not Eligible</span>
                  </div>
                </div>
              </div>
              <div v-if="eligibilityResult.person_results.length > 0" class="summary-group">
                <div class="summary-group-label">Individual Programs ({{ eligibilityResult.summary.persons_evaluated }} {{ eligibilityResult.summary.persons_evaluated === 1 ? 'person' : 'people' }})</div>
                <div class="summary-items">
                  <div class="summary-item success">
                    <span class="count">{{ totalIndividualEligible }}</span>
                    <span class="label">Eligible</span>
                  </div>
                  <div class="summary-item warning">
                    <span class="count">{{ totalIndividualConditional }}</span>
                    <span class="label">Conditional</span>
                  </div>
                  <div class="summary-item danger">
                    <span class="count">{{ totalIndividualNotEligible }}</span>
                    <span class="label">Not Eligible</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Household Info -->
            <div class="eligibility-section">
              <h4>Household Summary</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>Income as % FPL</label>
                  <span>{{ eligibilityResult.household.income_as_fpl_percent }}%</span>
                </div>
                <div class="info-item">
                  <label>Household Size</label>
                  <span>{{ eligibilityResult.household.household_size }}</span>
                </div>
                <div class="info-item">
                  <label>Total Annual Income</label>
                  <span>${{ Number(eligibilityResult.household.total_annual_income).toLocaleString() }}</span>
                </div>
              </div>
            </div>

            <!-- Eligible Programs -->
            <div v-if="eligibilityResult.household_programs.eligible.length > 0" class="eligibility-section">
              <h4 class="section-title success">
                <i class="pi pi-check-circle"></i>
                Eligible Programs ({{ eligibilityResult.household_programs.eligible.length }})
              </h4>
              <div class="program-list">
                <div v-for="program in eligibilityResult.household_programs.eligible" :key="program.program_code" class="program-card eligible">
                  <div class="program-header">
                    <Tag :value="program.program_name" severity="success" class="program-name-tag" />
                  </div>
                  <div class="program-eligibility-info">
                    <div v-if="program.categorical_basis" class="eligibility-reason categorical">
                      <i class="pi pi-star-fill"></i>
                      <span>Categorically eligible ({{ formatCategoricalBasis(program.categorical_basis) }})</span>
                    </div>
                    <div v-else-if="program.rule_details && program.rule_details.length > 0" class="rule-summary">
                      <div v-for="rule in program.rule_details.filter((r: any) => r.passed)" :key="rule.rule_code" class="eligibility-reason">
                        <i class="pi pi-check"></i>
                        <span>{{ rule.message || rule.rule_name }}</span>
                      </div>
                    </div>
                    <div v-else-if="program.reasons && program.reasons.length > 0" class="eligibility-reason">
                      <i class="pi pi-check"></i>
                      <span>{{ program.reasons[0] }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Conditionally Eligible -->
            <div v-if="eligibilityResult.household_programs.conditionally_eligible.length > 0" class="eligibility-section">
              <h4 class="section-title warning">
                <i class="pi pi-exclamation-triangle"></i>
                Conditionally Eligible ({{ eligibilityResult.household_programs.conditionally_eligible.length }})
              </h4>
              <div class="program-list">
                <div v-for="program in eligibilityResult.household_programs.conditionally_eligible" :key="program.program_code" class="program-card conditional">
                  <div class="program-header">
                    <Tag :value="program.program_name" severity="warn" class="program-name-tag" />
                  </div>
                  <div class="program-reasons">
                    <span v-for="(reason, idx) in program.reasons" :key="idx" class="reason">{{ reason }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Not Eligible -->
            <div v-if="eligibilityResult.household_programs.not_eligible.length > 0" class="eligibility-section collapsible">
              <h4 class="section-title danger" @click="showNotEligible = !showNotEligible">
                <i class="pi pi-times-circle"></i>
                Not Eligible ({{ eligibilityResult.household_programs.not_eligible.length }})
                <i :class="showNotEligible ? 'pi pi-chevron-up' : 'pi pi-chevron-down'" class="toggle-icon"></i>
              </h4>
              <div v-show="showNotEligible" class="program-list">
                <div v-for="program in eligibilityResult.household_programs.not_eligible" :key="program.program_code" class="program-card not-eligible">
                  <div class="program-header">
                    <Tag :value="program.program_name" severity="danger" class="program-name-tag" />
                  </div>
                  <div class="program-reasons">
                    <span v-for="(reason, idx) in program.reasons" :key="idx" class="reason">{{ reason }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Person Results -->
            <div v-if="eligibilityResult.person_results.length > 0" class="eligibility-section">
              <h4>Individual Eligibility</h4>
              <div v-for="person in eligibilityResult.person_results" :key="person.person_id" class="person-result">
                <div class="person-header">
                  <span class="person-name">{{ person.person_name }}</span>
                  <span class="person-age">Age: {{ person.age }}</span>
                  <div class="person-summary">
                    <Tag :value="`${person.summary.eligible_count} eligible`" severity="success" />
                    <Tag v-if="person.summary.conditional_count > 0" :value="`${person.summary.conditional_count} conditional`" severity="warn" />
                    <Tag v-if="person.summary.not_eligible_count > 0" :value="`${person.summary.not_eligible_count} not eligible`" severity="danger" />
                  </div>
                </div>
                <div v-if="person.eligible.length > 0" class="person-programs-detailed">
                  <div v-for="prog in person.eligible" :key="prog.program_code" class="person-program-card eligible">
                    <div class="program-header">
                      <Tag :value="prog.program_name" severity="success" class="program-name-tag" />
                    </div>
                    <div class="program-eligibility-info">
                      <div v-if="prog.categorical_basis" class="eligibility-reason categorical">
                        <i class="pi pi-star-fill"></i>
                        <span>Categorically eligible ({{ formatCategoricalBasis(prog.categorical_basis) }})</span>
                      </div>
                      <div v-else-if="prog.rule_details && prog.rule_details.length > 0" class="rule-summary">
                        <div v-for="rule in prog.rule_details.filter((r: any) => r.passed)" :key="rule.rule_code" class="eligibility-reason">
                          <i class="pi pi-check"></i>
                          <span>{{ rule.message || rule.rule_name }}</span>
                        </div>
                      </div>
                      <div v-else-if="prog.reasons && prog.reasons.length > 0" class="eligibility-reason">
                        <i class="pi pi-check"></i>
                        <span>{{ prog.reasons[0] }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-if="person.not_eligible.length > 0" class="person-programs-detailed not-eligible-section">
                  <div v-for="prog in person.not_eligible" :key="prog.program_code" class="person-program-card not-eligible">
                    <div class="program-header">
                      <Tag :value="prog.program_name" severity="danger" class="program-name-tag" />
                    </div>
                    <div class="program-reasons">
                      <span v-for="(reason, idx) in prog.reasons" :key="idx" class="reason">{{ reason }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="evaluated-at">
              Evaluated: {{ new Date(eligibilityResult.evaluated_at).toLocaleString() }}
            </div>
          </div>
        </template>
      </Card>


    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested household could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useHouseholds } from '../../composables/useHouseholds';
import { usePersons } from '../../composables/usePersons';
import { apiClient } from '../../composables/useApiClient';
import type { Household, Person } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
// Lifecycle actions available but not shown by default
// import HouseholdLifecycleActions from './HouseholdLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useHouseholds();
const { fetchByHousehold } = usePersons();

const household = ref<Household | null>(null);
const members = ref<Person[]>([]);
const membersLoading = ref(false);
const eligibilityResult = ref<any>(null);
const eligibilityLoading = ref(false);
const showNotEligible = ref(false);

// Computed totals for individual eligibility
const totalIndividualEligible = computed(() => {
  if (!eligibilityResult.value?.person_results) return 0;
  return eligibilityResult.value.person_results.reduce(
    (sum: number, p: any) => sum + (p.summary?.eligible_count || 0), 0
  );
});

const totalIndividualConditional = computed(() => {
  if (!eligibilityResult.value?.person_results) return 0;
  return eligibilityResult.value.person_results.reduce(
    (sum: number, p: any) => sum + (p.summary?.conditional_count || 0), 0
  );
});

const totalIndividualNotEligible = computed(() => {
  if (!eligibilityResult.value?.person_results) return 0;
  return eligibilityResult.value.person_results.reduce(
    (sum: number, p: any) => sum + (p.summary?.not_eligible_count || 0), 0
  );
});

const loadData = async () => {
  const id = route.params.id as string;
  household.value = await fetchOne(id);
  await loadMembers();
};

const loadMembers = async () => {
  if (!household.value) return;
  membersLoading.value = true;
  try {
    members.value = await fetchByHousehold(household.value.id);
  } catch (err) {
    console.error('Failed to load members:', err);
  } finally {
    membersLoading.value = false;
  }
};

const checkEligibility = async () => {
  if (!household.value) return;
  eligibilityLoading.value = true;
  try {
    const personIds = members.value.map(m => m.id);
    const response = await apiClient.post('/api/eligibility/preview', {
      household_id: household.value.id,
      person_ids: personIds.length > 0 ? personIds : undefined,
    });
    eligibilityResult.value = response.data;
  } catch (err) {
    console.error('Failed to check eligibility:', err);
  } finally {
    eligibilityLoading.value = false;
  }
};

const formatRelationship = (relationship: string) => {
  return relationship
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const formatCategoricalBasis = (basis: string) => {
  const basisMap: Record<string, string> = {
    'snap_recipient': 'SNAP recipient',
    'tanf_recipient': 'TANF recipient',
    'ssi_recipient': 'SSI recipient',
    'homeless': 'Homeless status',
    'foster_child': 'Foster child',
    'veteran': 'Veteran status',
  };
  return basisMap[basis] || basis.replace(/_/g, ' ');
};

const formatDateDisplay = (date: string | Date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString();
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this household?')) return;

  await remove(household.value!.id);
  router.push('/households');
};

const handleTransition = async () => {
  await loadData();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.entity-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.detail-header h2 {
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

.detail-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-fields-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem 2rem;
}

.detail-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-field label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.detail-field span {
  color: var(--text-color);
}

.assignment-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading,
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}

.card-title-with-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.loading-inline {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  color: var(--text-color-secondary);
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  color: var(--text-color-secondary);
  text-align: center;
}

.eligibility-results {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.eligibility-summary {
  display: flex;
  gap: 3rem;
  flex-wrap: wrap;
}

.summary-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-right: 3rem;
  border-right: 1px solid var(--surface-border);
}

.summary-group:last-child {
  border-right: none;
  padding-right: 0;
}

.summary-group-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-color-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.summary-items {
  display: flex;
  gap: 0.5rem;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  min-width: 90px;
}

.summary-item.success {
  background: var(--green-50);
  color: var(--green-700);
}

.summary-item.warning {
  background: var(--yellow-50);
  color: var(--yellow-700);
}

.summary-item.danger {
  background: var(--red-50);
  color: var(--red-700);
}

.summary-item .count {
  font-size: 2rem;
  font-weight: 700;
}

.summary-item .label {
  font-size: 0.875rem;
}

.eligibility-section {
  border-top: 1px solid var(--surface-border);
  padding-top: 1rem;
}

.eligibility-section h4 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-title.success {
  color: var(--green-600);
}

.section-title.warning {
  color: var(--yellow-600);
}

.section-title.danger {
  color: var(--red-600);
  cursor: pointer;
}

.toggle-icon {
  margin-left: auto;
}

.info-grid {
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
  color: var(--text-color-secondary);
  text-transform: uppercase;
}

.info-item span {
  font-weight: 600;
}

.program-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.program-card {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  border-left: 4px solid;
}

.program-card.eligible {
  background: var(--green-50);
  border-color: var(--green-500);
}

.program-card.conditional {
  background: var(--yellow-50);
  border-color: var(--yellow-500);
}

.program-card.not-eligible {
  background: var(--red-50);
  border-color: var(--red-500);
}

.program-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.program-name-tag {
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.4rem 0.75rem;
}

.program-details {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.program-eligibility-info {
  margin-top: 0.5rem;
}

.eligibility-reason {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--green-700);
  padding: 0.25rem 0;
}

.eligibility-reason.categorical {
  color: var(--green-600);
  font-weight: 500;
}

.eligibility-reason i {
  font-size: 0.75rem;
}

.rule-summary {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.program-reasons {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.5rem;
}

.program-reasons .reason {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.person-result {
  background: var(--surface-ground);
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 0.75rem;
}

.person-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.person-name {
  font-weight: 600;
}

.person-age {
  color: var(--text-color-secondary);
  font-size: 0.875rem;
}

.person-summary {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
}

.person-programs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.75rem;
}

.person-programs-detailed {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.person-programs-detailed.not-eligible-section {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--surface-border);
}

.person-program-card {
  padding: 0.5rem 0.75rem;
  border-radius: 4px;
  border-left: 3px solid;
}

.person-program-card.eligible {
  background: var(--green-50);
  border-color: var(--green-400);
}

.person-program-card.not-eligible {
  background: var(--red-50);
  border-color: var(--red-400);
}

.person-program-card .program-header {
  gap: 0.5rem;
}

.person-program-card .program-name {
  font-size: 0.9rem;
}

.program-tag {
  margin-right: 0.25rem;
}

.evaluated-at {
  font-size: 0.75rem;
  color: var(--text-color-secondary);
  text-align: right;
  padding-top: 1rem;
  border-top: 1px solid var(--surface-border);
}
</style>
