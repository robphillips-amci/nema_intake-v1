<!-- Generated: components/childcareenrollments/ChildcareEnrollmentList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>childcareenrollments</h2>
      <Button
        label="Create ChildcareEnrollment"
        icon="pi pi-plus"
        @click="router.push('/childcareenrollments/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="childcareenrollments"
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
          <Column field="child_id" header="Child Id" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/childcareenrollments/${data.id}`" class="link">
                {{ data.child_id }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by child id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="program_specific_type" header="Program Specific Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.program_specific_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="program_specific_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by program specific type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="funded_slot_type" header="Funded Slot Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.funded_slot_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="funded_slot_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by funded slot type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="classroom_id" header="Classroom Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by classroom id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="classroom_name" header="Classroom Name" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by classroom name"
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
import { useChildcareEnrollments } from '../../composables/useChildcareEnrollments';
import type { ChildcareEnrollment } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { childcareenrollments, loading, fetchAll, remove } = useChildcareEnrollments();

const filters = ref({
  child_id: { value: null, matchMode: 'contains' },
  program_specific_type: { value: null, matchMode: 'equals' },
  funded_slot_type: { value: null, matchMode: 'equals' },
  classroom_id: { value: null, matchMode: 'contains' },
  classroom_name: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedChildcareEnrollment = ref<ChildcareEnrollment | null>(null);

const program_specific_typeOptions = ['head_start', 'early_head_start', 'nc_pre_k', 'licensed_daycare'];
const funded_slot_typeOptions = ['head_start_100', 'early_head_start_100', 'nc_pre_k_state', 'head_start_10_over_income', 'private_pay', 'blended'];

const menuItems = computed(() => {
  if (!selectedChildcareEnrollment.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/childcareenrollments/${selectedChildcareEnrollment.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/childcareenrollments/${selectedChildcareEnrollment.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this childcareenrollment?')) {
          await remove(selectedChildcareEnrollment.value!.id);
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

const toggleMenu = (event: Event, childcareenrollment: ChildcareEnrollment) => {
  selectedChildcareEnrollment.value = childcareenrollment;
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