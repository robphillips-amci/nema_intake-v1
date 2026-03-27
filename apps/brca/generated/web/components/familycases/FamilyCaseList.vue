<!-- Generated: components/familycases/FamilyCaseList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>familycases</h2>
      <Button
        label="Create FamilyCase"
        icon="pi pi-plus"
        @click="router.push('/familycases/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="familycases"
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
          <Column field="case_number" header="Case Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/familycases/${data.id}`" class="link">
                {{ data.case_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by case number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="case_type" header="Case Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.case_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="case_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by case type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="open_date" header="Open Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.open_date) }}
            </template>
          </Column>

          <Column field="close_date" header="Close Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.close_date) }}
            </template>
          </Column>

          <Column field="status" header="Status" sortable>
            <template #body="{ data }">
              <Tag :value="data.status" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="statusOptions"
                @change="filterCallback()"
                placeholder="Filter by status"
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
import { useFamilyCases } from '../../composables/useFamilyCases';
import type { FamilyCase } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { familycases, loading, fetchAll, remove } = useFamilyCases();

const filters = ref({
  case_number: { value: null, matchMode: 'contains' },
  case_type: { value: null, matchMode: 'equals' },
  status: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedFamilyCase = ref<FamilyCase | null>(null);

const case_typeOptions = ['comprehensive_case_management', 'emergency_assistance', 'employment_services', 'education_support', 'housing_counseling', 'crisis_intervention'];
const statusOptions = ['intake', 'active', 'inactive', 'closed_successful', 'closed_unsuccessful', 'closed_moved', 'closed_unresponsive'];

const menuItems = computed(() => {
  if (!selectedFamilyCase.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/familycases/${selectedFamilyCase.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/familycases/${selectedFamilyCase.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this familycase?')) {
          await remove(selectedFamilyCase.value!.id);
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

const toggleMenu = (event: Event, familycase: FamilyCase) => {
  selectedFamilyCase.value = familycase;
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