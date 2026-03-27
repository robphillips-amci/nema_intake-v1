<!-- Generated: components/eligibilityrules/EligibilityRuleList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>Eligibility Rules</h2>
      <Button
        label="Create Rule"
        icon="pi pi-plus"
        @click="router.push('/eligibilityrules/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="eligibilityrules"
          :loading="loading"
          paginator
          :rows="50"
          :totalRecords="totalRecords"
          :lazy="true"
          @page="onPage"
          @sort="onSort"
          filterDisplay="row"
          stripedRows
          removableSort
          size="small"
        >
          <Column field="name" header="Name" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/eligibilityrules/${data.id}`" class="link">
                {{ data.name }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search..."
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="rule_code" header="Rule Code" sortable style="width: 150px">
            <template #body="{ data }">
              <span class="rule-code">{{ data.rule_code }}</span>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search..."
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="program_id" header="Program" sortable style="width: 200px">
            <template #body="{ data }">
              {{ getProgramName(data.program_id) }}
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="programOptions"
                optionLabel="name"
                optionValue="id"
                @change="filterCallback()"
                placeholder="All Programs"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="rule_type" header="Type" sortable style="width: 140px">
            <template #body="{ data }">
              <Tag :value="formatRuleType(data.rule_type)" :severity="getRuleTypeSeverity(data.rule_type)" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="rule_typeOptions"
                @change="filterCallback()"
                placeholder="All Types"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column header="Requirement" style="width: 250px">
            <template #body="{ data }">
              <span class="requirement-text">{{ getRequirementSummary(data) }}</span>
            </template>
          </Column>

          <Column header="" style="width: 50px" :exportable="false">
            <template #body="{ data }">
              <Button
                icon="pi pi-ellipsis-v"
                text
                size="small"
                @click="toggleMenu($event, data)"
              />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Menu ref="menu" :model="menuItems" popup />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useEligibilityRules } from '../../composables/useEligibilityRules';
import { usePrograms } from '../../composables/usePrograms';
import type { EligibilityRule } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { eligibilityrules, loading, fetchAll, remove } = useEligibilityRules();
const { programs, fetchAll: fetchPrograms } = usePrograms();

const programOptions = computed(() => programs.value);

const getProgramName = (programId: string) => {
  const program = programs.value.find(p => p.id === programId);
  return program?.name || programId;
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
    'relationship': 'Relationship',
    'role': 'Role',
    'boolean_flag': 'Flag',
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
  const { rule_type, operator, value, values, rule_logic } = rule;

  // Build requirement text based on rule type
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

  // Fallback
  return value || (values ? values.join(', ') : '');
};

const filters = ref({
  rule_code: { value: null, matchMode: 'contains' },
  name: { value: null, matchMode: 'contains' },
  program_id: { value: null, matchMode: 'equals' },
  rule_type: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedEligibilityRule = ref<EligibilityRule | null>(null);

const rule_typeOptions = [
  'income_fpl_percent',
  'income_absolute',
  'age_range',
  'age_minimum',
  'age_maximum',
  'household_size',
  'county',
  'categorical',
  'homeowner_status',
  'custom'
];

const menuItems = computed(() => {
  if (!selectedEligibilityRule.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/eligibilityrules/${selectedEligibilityRule.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/eligibilityrules/${selectedEligibilityRule.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this rule?')) {
          await remove(selectedEligibilityRule.value!.id);
          await loadData();
        }
      },
    },
  ];
});

const loadData = async () => {
  const params: Record<string, any> = {
    page: currentPage.value,
    limit: 50,
  };

  // Add sort parameter if sorting is active
  if (sortField.value) {
    params.sort = sortOrder.value === -1 ? `-${sortField.value}` : sortField.value;
  }

  const result = await fetchAll(params);
  totalRecords.value = result.meta.total;
};

const onPage = (event: any) => {
  currentPage.value = event.page + 1;
  loadData();
};

const onSort = (event: any) => {
  sortField.value = event.sortField;
  sortOrder.value = event.sortOrder;
  loadData();
};

const toggleMenu = (event: Event, eligibilityrule: EligibilityRule) => {
  selectedEligibilityRule.value = eligibilityrule;
  menu.value.toggle(event);
};

onMounted(async () => {
  await fetchPrograms({ limit: 100 });
  loadData();
});
</script>

<style scoped>
.entity-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list-header h2 {
  margin: 0;
}

.link {
  color: var(--primary-color);
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.rule-code {
  font-family: monospace;
  font-size: 0.9rem;
  color: var(--text-color-secondary);
}

.requirement-text {
  font-size: 0.9rem;
  color: var(--text-color-secondary);
}

:deep(.p-column-filter) {
  width: 100%;
}

:deep(.p-datatable-sm .p-datatable-tbody > tr > td) {
  padding: 0.5rem 0.75rem;
}
</style>
