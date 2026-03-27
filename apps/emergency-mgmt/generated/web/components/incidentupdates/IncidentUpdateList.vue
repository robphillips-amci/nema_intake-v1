<!-- Generated: components/incidentupdates/IncidentUpdateList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>incidentupdates</h2>
      <Button
        label="Create IncidentUpdate"
        icon="pi pi-plus"
        @click="router.push('/incidentupdates/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="incidentupdates"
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
              <RouterLink :to="`/incidentupdates/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
            </template>
          </Column>

          <Column field="incident_ref" header="Incident Ref" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by incident ref"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="update_type" header="Update Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.update_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="update_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by update type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="visibility" header="Visibility" sortable>
            <template #body="{ data }">
              <Tag :value="data.visibility" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="visibilityOptions"
                @change="filterCallback()"
                placeholder="Filter by visibility"
                class="p-column-filter"
                showClear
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
import { useIncidentUpdates } from '../../composables/useIncidentUpdates';
import type { IncidentUpdate } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { incidentupdates, loading, fetchAll, remove } = useIncidentUpdates();

const filters = ref({
  incident_ref: { value: null, matchMode: 'contains' },
  update_type: { value: null, matchMode: 'equals' },
  visibility: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedIncidentUpdate = ref<IncidentUpdate | null>(null);

const update_typeOptions = ['status_change', 'note', 'action_taken', 'resource_deployed'];
const visibilityOptions = ['internal', 'public'];

const menuItems = computed(() => {
  if (!selectedIncidentUpdate.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/incidentupdates/${selectedIncidentUpdate.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/incidentupdates/${selectedIncidentUpdate.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this incidentupdate?')) {
          await remove(selectedIncidentUpdate.value!.id);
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

const toggleMenu = (event: Event, incidentupdate: IncidentUpdate) => {
  selectedIncidentUpdate.value = incidentupdate;
  menu.value.toggle(event);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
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