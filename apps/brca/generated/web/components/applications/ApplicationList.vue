<!-- Generated: components/applications/ApplicationList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>applications</h2>
      <Button
        label="Create Application"
        icon="pi pi-plus"
        @click="router.push('/applications/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="applications"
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
          <Column field="application_number" header="Application Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/applications/${data.id}`" class="link">
                {{ data.application_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by application number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="application_date" header="Application Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.application_date) }}
            </template>
          </Column>

          <Column field="application_method" header="Application Method" sortable>
            <template #body="{ data }">
              <Tag :value="data.application_method" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="application_methodOptions"
                @change="filterCallback()"
                placeholder="Filter by application method"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="programs_requested" header="Programs Requested" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by programs requested"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="priority_score" header="Priority Score" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by priority score"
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
import { useApplications } from '../../composables/useApplications';
import type { Application } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { applications, loading, fetchAll, remove } = useApplications();

const filters = ref({
  application_number: { value: null, matchMode: 'contains' },
  application_method: { value: null, matchMode: 'equals' },
  programs_requested: { value: null, matchMode: 'contains' },
  priority_score: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedApplication = ref<Application | null>(null);

const application_methodOptions = ['in_person', 'kiosk', 'online_portal', 'phone', 'mail'];

const menuItems = computed(() => {
  if (!selectedApplication.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/applications/${selectedApplication.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/applications/${selectedApplication.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this application?')) {
          await remove(selectedApplication.value!.id);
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

const toggleMenu = (event: Event, application: Application) => {
  selectedApplication.value = application;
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