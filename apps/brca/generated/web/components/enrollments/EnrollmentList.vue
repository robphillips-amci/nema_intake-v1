<!-- Generated: components/enrollments/EnrollmentList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>enrollments</h2>
      <Button
        label="Create Enrollment"
        icon="pi pi-plus"
        @click="router.push('/enrollments/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="enrollments"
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
          <Column field="enrollment_number" header="Enrollment Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/enrollments/${data.id}`" class="link">
                {{ data.enrollment_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by enrollment number"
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

          <Column field="program_year" header="Program Year" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by program year"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="funding_source" header="Funding Source" sortable>
            <template #body="{ data }">
              <Tag :value="data.funding_source" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="funding_sourceOptions"
                @change="filterCallback()"
                placeholder="Filter by funding source"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="start_date" header="Start Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.start_date) }}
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
import { useEnrollments } from '../../composables/useEnrollments';
import type { Enrollment } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { enrollments, loading, fetchAll, remove } = useEnrollments();

const filters = ref({
  enrollment_number: { value: null, matchMode: 'contains' },
  program_type: { value: null, matchMode: 'equals' },
  program_year: { value: null, matchMode: 'contains' },
  funding_source: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedEnrollment = ref<Enrollment | null>(null);

const program_typeOptions = ['head_start', 'early_head_start', 'nc_pre_k', 'daycare', 'csbg_case_management', 'energy_assistance', 'weatherization', 'senior_meals_home_delivered', 'senior_meals_congregate', 'adult_day_care', 'affordable_housing', 'volunteer_foster_grandparent', 'volunteer_scsep'];
const funding_sourceOptions = ['federal_head_start', 'nc_pre_k', 'csbg', 'liheap', 'weatherization_doe', 'weatherization_liheap', 'older_americans_act', 'cdbg', 'senior_corps_fgp', 'scsep', 'private_pay'];

const menuItems = computed(() => {
  if (!selectedEnrollment.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/enrollments/${selectedEnrollment.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/enrollments/${selectedEnrollment.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this enrollment?')) {
          await remove(selectedEnrollment.value!.id);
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

const toggleMenu = (event: Event, enrollment: Enrollment) => {
  selectedEnrollment.value = enrollment;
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