<!-- Generated: components/weatherizationprojects/WeatherizationProjectList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>weatherizationprojects</h2>
      <Button
        label="Create WeatherizationProject"
        icon="pi pi-plus"
        @click="router.push('/weatherizationprojects/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="weatherizationprojects"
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
          <Column field="project_number" header="Project Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/weatherizationprojects/${data.id}`" class="link">
                {{ data.project_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by project number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="property_address" header="Property Address" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by property address"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="property_type" header="Property Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.property_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="property_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by property type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="homeowner_name" header="Homeowner Name" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by homeowner name"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="ownership_verified" header="Ownership Verified" sortable>
            <template #body="{ data }">
              <Tag :value="data.ownership_verified ? 'Yes' : 'No'" :severity="data.ownership_verified ? 'success' : 'secondary'" />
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
import { useWeatherizationProjects } from '../../composables/useWeatherizationProjects';
import type { WeatherizationProject } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { weatherizationprojects, loading, fetchAll, remove } = useWeatherizationProjects();

const filters = ref({
  project_number: { value: null, matchMode: 'contains' },
  property_address: { value: null, matchMode: 'contains' },
  property_type: { value: null, matchMode: 'equals' },
  homeowner_name: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedWeatherizationProject = ref<WeatherizationProject | null>(null);

const property_typeOptions = ['single_family', 'manufactured_home', 'multi_family', 'apartment'];

const menuItems = computed(() => {
  if (!selectedWeatherizationProject.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/weatherizationprojects/${selectedWeatherizationProject.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/weatherizationprojects/${selectedWeatherizationProject.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this weatherizationproject?')) {
          await remove(selectedWeatherizationProject.value!.id);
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

const toggleMenu = (event: Event, weatherizationproject: WeatherizationProject) => {
  selectedWeatherizationProject.value = weatherizationproject;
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