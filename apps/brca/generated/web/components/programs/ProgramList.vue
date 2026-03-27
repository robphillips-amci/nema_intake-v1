<!-- Generated: components/programs/ProgramList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>programs</h2>
      <Button
        label="Create Program"
        icon="pi pi-plus"
        @click="router.push('/programs/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="programs"
          :loading="loading"
          paginator
          :rows="20"
          :totalRecords="totalRecords"
          :lazy="true"
          @page="onPage"
          @sort="onSort"
          filterDisplay="row"
          stripedRows
          removableSort
        >
          <Column field="name" header="Name" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/programs/${data.id}`" class="link">
                {{ data.name }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by name"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="program_code" header="Program Code" sortable>
            <template #body="{ data }">
              <span class="program-code">{{ data.program_code }}</span>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by program code"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="program_type" header="Program Type" sortable>
            <template #body="{ data }">
              <Tag :value="formatEnumValue(data.program_type)" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="program_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by program type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="category" header="Category" sortable>
            <template #body="{ data }">
              <Tag :value="formatEnumValue(data.category)" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="categoryOptions"
                @change="filterCallback()"
                placeholder="Filter by category"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="applies_to" header="Applies To" sortable>
            <template #body="{ data }">
              <Tag :value="formatEnumValue(data.applies_to)" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="applies_toOptions"
                @change="filterCallback()"
                placeholder="Filter by applies to"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="state" header="Status" sortable>
            <template #body="{ data }">
              <Tag
                :value="data.state"
                :severity="getStateColor(data.state)"
              />
            </template>
          </Column>

          <Column header="Actions" :exportable="false">
            <template #body="{ data }">
              <Button
                icon="pi pi-ellipsis-v"
                text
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
import { usePrograms } from '../../composables/usePrograms';
import type { Program } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { programs, loading, fetchAll, remove } = usePrograms();

const filters = ref({
  program_code: { value: null, matchMode: 'contains' },
  name: { value: null, matchMode: 'contains' },
  program_type: { value: null, matchMode: 'equals' },
  category: { value: null, matchMode: 'equals' },
  applies_to: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedProgram = ref<Program | null>(null);

const program_typeOptions = ['head_start', 'early_head_start', 'nc_prek', 'daycare', 'csbg', 'energy_assistance', 'weatherization', 'senior_meals_home', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_fgp', 'volunteer_scsep'];
const categoryOptions = ['early_childhood', 'energy', 'housing', 'senior_services', 'case_management', 'volunteer'];
const applies_toOptions = ['household', 'person'];

const menuItems = computed(() => {
  if (!selectedProgram.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/programs/${selectedProgram.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/programs/${selectedProgram.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this program?')) {
          await remove(selectedProgram.value!.id);
          await loadData();
        }
      },
    },
  ];
});

const loadData = async () => {
  const params: Record<string, any> = {
    page: currentPage.value,
    limit: 20,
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

const toggleMenu = (event: Event, program: Program) => {
  selectedProgram.value = program;
  menu.value.toggle(event);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};

const getStateColor = (state: string) => {
  const colorMap: Record<string, string> = {
    new: 'info',
    assigned: 'warning',
    in_progress: 'primary',
    resolved: 'success',
    closed: 'secondary',
  };
  return colorMap[state] || 'secondary';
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

onMounted(() => {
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

.program-code {
  font-family: monospace;
  font-size: 0.9rem;
  color: var(--text-color-secondary);
}

:deep(.p-column-filter) {
  width: 100%;
}
</style>