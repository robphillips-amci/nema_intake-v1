<!-- Generated: components/volunteers/VolunteerList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>volunteers</h2>
      <Button
        label="Create Volunteer"
        icon="pi pi-plus"
        @click="router.push('/volunteers/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="volunteers"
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
          <Column field="volunteer_number" header="Volunteer Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/volunteers/${data.id}`" class="link">
                {{ data.volunteer_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by volunteer number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="volunteer_type" header="Volunteer Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.volunteer_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="volunteer_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by volunteer type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="application_date" header="Application Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.application_date) }}
            </template>
          </Column>

          <Column field="start_date" header="Start Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.start_date) }}
            </template>
          </Column>

          <Column field="end_date" header="End Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.end_date) }}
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
import { useVolunteers } from '../../composables/useVolunteers';
import type { Volunteer } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { volunteers, loading, fetchAll, remove } = useVolunteers();

const filters = ref({
  volunteer_number: { value: null, matchMode: 'contains' },
  volunteer_type: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedVolunteer = ref<Volunteer | null>(null);

const volunteer_typeOptions = ['foster_grandparent_program', 'scsep', 'head_start_parent', 'general_volunteer'];

const menuItems = computed(() => {
  if (!selectedVolunteer.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/volunteers/${selectedVolunteer.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/volunteers/${selectedVolunteer.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this volunteer?')) {
          await remove(selectedVolunteer.value!.id);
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

const toggleMenu = (event: Event, volunteer: Volunteer) => {
  selectedVolunteer.value = volunteer;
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