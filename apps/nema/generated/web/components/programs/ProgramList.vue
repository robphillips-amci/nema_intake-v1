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
          <Column field="id" header="ID" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/programs/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
            </template>
          </Column>

          <Column field="program_code" header="Program Code" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by program code"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="name" header="Name" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by name"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="program_type" header="Program Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.program_type" />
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
              <Tag :value="data.category" />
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

          <Column field="administering_agency" header="Administering Agency" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by administering agency"
                class="p-column-filter"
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
  administering_agency: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedProgram = ref<Program | null>(null);

const program_typeOptions = ['fema_ihp_housing', 'fema_ihp_ona', 'sba_disaster_loan', 'red_cross', 'state_grant', 'county_grant', 'nonprofit', 'utility_assistance', 'crisis_counseling', 'legal_services', 'case_management'];
const categoryOptions = ['housing', 'personal_property', 'financial', 'health', 'employment', 'services'];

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
  const params = {
    page: currentPage.value,
    limit: 20,
  };

  const result = await fetchAll(params);
  totalRecords.value = result.meta.total;
};

const onPage = (event: any) => {
  currentPage.value = event.page + 1;
  loadData();
};

const onSort = () => {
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

:deep(.p-column-filter) {
  width: 100%;
}
</style>