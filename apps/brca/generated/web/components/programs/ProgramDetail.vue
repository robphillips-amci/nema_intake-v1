<!-- Generated: components/programs/ProgramDetail.vue -->
<template>
  <div v-if="program" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <div class="header-title">
          <h2>{{ program.name }}</h2>
          <Tag :value="program.program_code" class="program-code-tag" />
        </div>
      </div>
      <div class="header-actions">
        <Tag :value="program.is_active ? 'Active' : 'Inactive'" :severity="program.is_active ? 'success' : 'secondary'" />
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/programs/${program.id}/edit`)"
        />
      </div>
    </div>

    <div class="detail-grid">
      <!-- Program Overview Card -->
      <Card class="detail-card full-width">
        <template #title>Program Overview</template>
        <template #content>
          <div class="overview-section">
            <div class="description-block">
              <label>Description</label>
              <p class="description-text">{{ program.description }}</p>
            </div>
            <div class="eligibility-summary-block">
              <label>Eligibility Summary</label>
              <p class="eligibility-summary-text">{{ program.eligibility_summary }}</p>
            </div>
          </div>
        </template>
      </Card>

      <!-- Program Details Card -->
      <Card class="detail-card">
        <template #title>Program Details</template>
        <template #content>
          <div class="detail-fields-grid">
            <div class="detail-field">
              <label>Program Type</label>
              <Tag :value="formatEnumValue(program.program_type)" />
            </div>

            <div class="detail-field">
              <label>Category</label>
              <Tag :value="formatEnumValue(program.category)" />
            </div>

            <div class="detail-field">
              <label>Applies To</label>
              <Tag :value="program.applies_to" :severity="program.applies_to === 'household' ? 'info' : 'warn'" />
            </div>

            <div class="detail-field">
              <label>Funding Source</label>
              <Tag :value="formatEnumValue(program.funding_source)" />
            </div>

            <div class="detail-field">
              <label>Application Period</label>
              <Tag :value="formatEnumValue(program.application_period)" />
            </div>

            <div class="detail-field">
              <label>Waitlist</label>
              <Tag :value="program.waitlist_enabled ? 'Enabled' : 'Disabled'" :severity="program.waitlist_enabled ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field" v-if="program.income_limit_fpl_percent">
              <label>Income Limit</label>
              <span>{{ program.income_limit_fpl_percent }}% FPL</span>
            </div>

            <div class="detail-field" v-if="program.max_enrollment">
              <label>Enrollment</label>
              <span>{{ program.current_enrollment || 0 }} / {{ program.max_enrollment }}</span>
            </div>
          </div>
        </template>
      </Card>

      <!-- Additional Info Card -->
      <Card class="detail-card">
        <template #title>Additional Information</template>
        <template #content>
          <div class="detail-fields-grid">
            <div class="detail-field" v-if="program.person_role_filter?.length">
              <label>Target Population</label>
              <div class="tag-list">
                <Tag v-for="role in program.person_role_filter" :key="role" :value="formatEnumValue(String(role))" severity="info" />
              </div>
            </div>

            <div class="detail-field" v-if="program.required_documents?.length">
              <label>Required Documents</label>
              <div class="tag-list">
                <Tag v-for="doc in program.required_documents" :key="doc" :value="formatEnumValue(String(doc))" />
              </div>
            </div>

            <div class="detail-field" v-if="program.categorical_eligibility?.length">
              <label>Categorical Eligibility</label>
              <div class="tag-list">
                <Tag v-for="cat in program.categorical_eligibility" :key="cat" :value="formatEnumValue(String(cat))" severity="success" />
              </div>
            </div>

            <div class="detail-field" v-if="program.application_open_date">
              <label>Application Open</label>
              <span>{{ formatDate(program.application_open_date) }}</span>
            </div>

            <div class="detail-field" v-if="program.application_close_date">
              <label>Application Close</label>
              <span>{{ formatDate(program.application_close_date) }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="program.status" :severity="getStatusSeverity(program.status)" />
            </div>
          </div>
        </template>
      </Card>

      <!-- Eligibility Rules Card -->
      <Card class="detail-card full-width">
        <template #title>
          <div class="card-title-with-count">
            <span>Eligibility Rules</span>
            <Tag :value="`${rules.length} rules`" severity="info" />
          </div>
        </template>
        <template #content>
          <div v-if="rulesLoading" class="loading-inline">
            <i class="pi pi-spin pi-spinner"></i>
            <span>Loading rules...</span>
          </div>
          <div v-else-if="rules.length === 0" class="no-data">
            <i class="pi pi-info-circle"></i>
            <p>No eligibility rules configured for this program.</p>
            <Button
              label="Add Rule"
              icon="pi pi-plus"
              size="small"
              @click="router.push(`/eligibilityrules/new?program_id=${program.id}`)"
            />
          </div>
          <DataTable v-else :value="rules" stripedRows size="small">
            <Column field="name" header="Rule Name">
              <template #body="{ data }">
                <RouterLink :to="`/eligibilityrules/${data.id}`" class="link">
                  {{ data.name }}
                </RouterLink>
              </template>
            </Column>
            <Column field="rule_type" header="Type" style="width: 120px">
              <template #body="{ data }">
                <Tag :value="formatRuleType(data.rule_type)" :severity="getRuleTypeSeverity(data.rule_type)" />
              </template>
            </Column>
            <Column header="Requirement" style="width: 200px">
              <template #body="{ data }">
                <span class="requirement-text">{{ getRequirementSummary(data) }}</span>
              </template>
            </Column>
            <Column field="rule_logic" header="Logic" style="width: 100px">
              <template #body="{ data }">
                <Tag
                  :value="data.rule_logic"
                  :severity="data.rule_logic === 'must_pass' ? 'danger' : data.rule_logic === 'bonus' ? 'success' : 'warn'"
                />
              </template>
            </Column>
            <Column field="applies_to" header="Applies To" style="width: 100px">
              <template #body="{ data }">
                <Tag :value="data.applies_to" :severity="data.applies_to === 'household' ? 'info' : 'warn'" />
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested program could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePrograms } from '../../composables/usePrograms';
import { useEligibilityRules } from '../../composables/useEligibilityRules';
import type { Program, EligibilityRule } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';

const router = useRouter();
const route = useRoute();
const { fetchOne, loading } = usePrograms();
const { fetchAll: fetchRules } = useEligibilityRules();

const program = ref<Program | null>(null);
const rules = ref<EligibilityRule[]>([]);
const rulesLoading = ref(false);

const loadData = async () => {
  const id = route.params.id as string;
  program.value = await fetchOne(id);
  await loadRules();
};

const loadRules = async () => {
  if (!program.value) return;
  rulesLoading.value = true;
  try {
    const result = await fetchRules({ program_id: program.value.id, limit: 100, sort: 'priority_order' });
    rules.value = result.data;
  } catch (err) {
    console.error('Failed to load rules:', err);
  } finally {
    rulesLoading.value = false;
  }
};

const formatEnumValue = (value: string) => {
  if (!value) return '';

  // Known acronyms that should stay uppercase
  const acronyms = ['tanf', 'csbg', 'fgp', 'scsep', 'ssi', 'snap', 'fpl', 'wap', 'harrp', 'liheap', 'doe', 'cdbg', 'hhf', 'nc', 'prek', 'hud'];

  // Special mappings for complex values
  const specialMappings: Record<string, string> = {
    'head_start': 'Head Start',
    'early_head_start': 'Early Head Start',
    'nc_prek': 'NC Pre-K',
    'volunteer_fgp': 'Foster Grandparent (FGP)',
    'volunteer_scsep': 'SCSEP',
    'senior_meals_home': 'Home Delivered Meals',
    'senior_meals_congregate': 'Congregate Meals',
    'adult_day_care': 'Adult Day Care',
    'affordable_housing': 'Affordable Housing',
    'energy_assistance': 'Energy Assistance',
    'early_childhood': 'Early Childhood',
    'senior_services': 'Senior Services',
    'case_management': 'Case Management',
    'federal_head_start': 'Federal Head Start',
    'older_americans_act': 'Older Americans Act',
    'senior_corps_fgp': 'Senior Corps FGP',
    'private_pay': 'Private Pay',
    'year_round': 'Year Round',
    'waitlist_only': 'Waitlist Only',
    'weatherization_doe': 'Weatherization (DOE)',
    'proof_of_identity': 'Proof of Identity',
    'proof_of_residence': 'Proof of Residence',
    'proof_of_income': 'Proof of Income',
    'birth_certificate': 'Birth Certificate',
    'social_security_card': 'Social Security Card',
    'snap_recipient': 'SNAP Recipient',
    'tanf_recipient': 'TANF Recipient',
    'ssi_recipient': 'SSI Recipient',
  };

  // Check for special mapping first
  if (specialMappings[value]) {
    return specialMappings[value];
  }

  // Otherwise, split by underscore and handle each word
  return value
    .split('_')
    .map(word => {
      const lower = word.toLowerCase();
      if (acronyms.includes(lower)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
};

const formatDate = (date: string | Date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString();
};

const getStatusSeverity = (status: string) => {
  switch (status) {
    case 'active': return 'success';
    case 'suspended': return 'warn';
    case 'discontinued': return 'danger';
    default: return undefined;
  }
};

const formatRuleType = (ruleType: string) => {
  const typeMap: Record<string, string> = {
    'income_fpl_percent': 'Income %FPL',
    'income_absolute': 'Income $',
    'age_range': 'Age Range',
    'age_minimum': 'Age Min',
    'age_maximum': 'Age Max',
    'household_size': 'HH Size',
    'county': 'County',
    'categorical': 'Categorical',
    'homeowner_status': 'Homeowner',
    'custom': 'Custom'
  };
  return typeMap[ruleType] || ruleType;
};

const getRuleTypeSeverity = (ruleType: string) => {
  if (ruleType.includes('income')) return 'warn';
  if (ruleType.includes('age')) return 'info';
  if (ruleType === 'county') return 'success';
  if (ruleType === 'categorical') return 'secondary';
  return undefined;
};

const getRequirementSummary = (rule: any) => {
  const { rule_type, value, values, rule_logic } = rule;

  if (rule_type === 'income_fpl_percent') {
    return `≤ ${value}% FPL`;
  }
  if (rule_type === 'income_absolute') {
    return `≤ $${Number(value).toLocaleString()}`;
  }
  if (rule_type === 'age_minimum') {
    return `Age ${value}+`;
  }
  if (rule_type === 'age_maximum') {
    return `Age ≤ ${value}`;
  }
  if (rule_type === 'age_range') {
    return `Age = ${value}`;
  }
  if (rule_type === 'county') {
    if (values && values.length > 0) {
      if (values.length <= 3) {
        return values.join(', ');
      }
      return `${values.slice(0, 2).join(', ')} +${values.length - 2} more`;
    }
    return value || '';
  }
  if (rule_type === 'categorical' || rule_type === 'boolean_flag') {
    const prefix = rule_logic === 'bonus' ? '✓ ' : '';
    return prefix + (rule.success_message || rule.field_path);
  }
  if (rule_type === 'homeowner_status') {
    return rule_logic === 'must_pass' ? 'Must own home' : 'Homeowner preferred';
  }

  return value || (values ? values.join(', ') : '');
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

.header-title {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-title h2 {
  margin: 0;
}

.program-code-tag {
  font-family: monospace;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

.overview-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.description-block,
.eligibility-summary-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.description-block label,
.eligibility-summary-block label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.description-text,
.eligibility-summary-text {
  margin: 0;
  line-height: 1.6;
  color: var(--text-color);
}

.eligibility-summary-text {
  padding: 1rem;
  background: var(--surface-ground);
  border-radius: 6px;
  border-left: 4px solid var(--primary-color);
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

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.card-title-with-count {
  display: flex;
  align-items: center;
  gap: 0.75rem;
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
  gap: 0.75rem;
  padding: 2rem;
  color: var(--text-color-secondary);
  text-align: center;
}

.no-data i {
  font-size: 2rem;
  opacity: 0.5;
}

.no-data p {
  margin: 0;
}

.link {
  color: var(--primary-color);
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.requirement-text {
  font-size: 0.9rem;
  color: var(--text-color-secondary);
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
</style>
