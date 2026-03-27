<!-- Generated: components/projectworksheets/ProjectWorksheetList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>projectworksheets</h2>
      <Button
        label="Create ProjectWorksheet"
        icon="pi pi-plus"
        @click="router.push('/projectworksheets/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="projectworksheets"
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
              <RouterLink :to="`/projectworksheets/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
            </template>
          </Column>

          <Column field="pw_number" header="Pw Number" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by pw number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="disaster_number" header="Disaster Number" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by disaster number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="fema_pa_id" header="Fema Pa Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by fema pa id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="project_title" header="Project Title" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by project title"
                class="p-column-filter"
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
import { useProjectWorksheets } from '../../composables/useProjectWorksheets';
import type { ProjectWorksheet } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { projectworksheets, loading, fetchAll, remove } = useProjectWorksheets();

const filters = ref({
  pw_number: { value: null, matchMode: 'contains' },
  disaster_number: { value: null, matchMode: 'contains' },
  fema_pa_id: { value: null, matchMode: 'contains' },
  project_title: { value: null, matchMode: 'contains' },
  category: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedProjectWorksheet = ref<ProjectWorksheet | null>(null);

const categoryOptions = ['a_debris_removal', 'b_emergency_protective', 'c_roads_bridges', 'd_water_control', 'e_buildings_equipment', 'f_utilities', 'g_parks_recreation'];

const menuItems = computed(() => {
  if (!selectedProjectWorksheet.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/projectworksheets/${selectedProjectWorksheet.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/projectworksheets/${selectedProjectWorksheet.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this projectworksheet?')) {
          await remove(selectedProjectWorksheet.value!.id);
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

const toggleMenu = (event: Event, projectworksheet: ProjectWorksheet) => {
  selectedProjectWorksheet.value = projectworksheet;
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