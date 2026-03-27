<!-- Generated: components/disasterevents/DisasterEventList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>disasterevents</h2>
      <Button
        label="Create DisasterEvent"
        icon="pi pi-plus"
        @click="router.push('/disasterevents/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="disasterevents"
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
              <RouterLink :to="`/disasterevents/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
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

          <Column field="disaster_name" header="Disaster Name" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by disaster name"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="disaster_type" header="Disaster Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.disaster_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="disaster_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by disaster type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="state_abbr" header="State Abbr" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by state abbr"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="declared_counties" header="Declared Counties" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by declared counties"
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
import { useDisasterEvents } from '../../composables/useDisasterEvents';
import type { DisasterEvent } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { disasterevents, loading, fetchAll, remove } = useDisasterEvents();

const filters = ref({
  disaster_number: { value: null, matchMode: 'contains' },
  disaster_name: { value: null, matchMode: 'contains' },
  disaster_type: { value: null, matchMode: 'equals' },
  state_abbr: { value: null, matchMode: 'contains' },
  declared_counties: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedDisasterEvent = ref<DisasterEvent | null>(null);

const disaster_typeOptions = ['hurricane', 'flood', 'tornado', 'wildfire', 'earthquake', 'winter_storm', 'severe_storm', 'mudslide', 'other'];

const menuItems = computed(() => {
  if (!selectedDisasterEvent.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/disasterevents/${selectedDisasterEvent.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/disasterevents/${selectedDisasterEvent.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this disasterevent?')) {
          await remove(selectedDisasterEvent.value!.id);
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

const toggleMenu = (event: Event, disasterevent: DisasterEvent) => {
  selectedDisasterEvent.value = disasterevent;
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