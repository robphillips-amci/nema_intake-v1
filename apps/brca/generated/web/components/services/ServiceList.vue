<!-- Generated: components/services/ServiceList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>services</h2>
      <Button
        label="Create Service"
        icon="pi pi-plus"
        @click="router.push('/services/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="services"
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
          <Column field="service_number" header="Service Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/services/${data.id}`" class="link">
                {{ data.service_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by service number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="service_category" header="Service Category" sortable>
            <template #body="{ data }">
              <Tag :value="data.service_category" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="service_categoryOptions"
                @change="filterCallback()"
                placeholder="Filter by service category"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="service_type" header="Service Type" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by service type"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="service_date" header="Service Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.service_date) }}
            </template>
          </Column>

          <Column field="quantity" header="Quantity" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by quantity"
                class="p-column-filter"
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
import { useServices } from '../../composables/useServices';
import type { Service } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { services, loading, fetchAll, remove } = useServices();

const filters = ref({
  service_number: { value: null, matchMode: 'contains' },
  service_category: { value: null, matchMode: 'equals' },
  service_type: { value: null, matchMode: 'contains' },
  quantity: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedService = ref<Service | null>(null);

const service_categoryOptions = ['emergency_assistance', 'employment_services', 'education_services', 'income_management', 'housing_services', 'health_services', 'nutrition_services', 'childcare_services', 'senior_services', 'transportation', 'legal_services', 'crisis_intervention', 'other'];

const menuItems = computed(() => {
  if (!selectedService.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/services/${selectedService.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/services/${selectedService.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this service?')) {
          await remove(selectedService.value!.id);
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

const toggleMenu = (event: Event, service: Service) => {
  selectedService.value = service;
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