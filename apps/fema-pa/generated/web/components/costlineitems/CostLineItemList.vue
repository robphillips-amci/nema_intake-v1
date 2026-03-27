<!-- Generated: components/costlineitems/CostLineItemList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>costlineitems</h2>
      <Button
        label="Create CostLineItem"
        icon="pi pi-plus"
        @click="router.push('/costlineitems/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="costlineitems"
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
              <RouterLink :to="`/costlineitems/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
            </template>
          </Column>

          <Column field="project_worksheet_id" header="Project Worksheet Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by project worksheet id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="cost_type" header="Cost Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.cost_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="cost_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by cost type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="description" header="Description" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by description"
                class="p-column-filter"
              />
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

          <Column field="unit" header="Unit" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by unit"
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
import { useCostLineItems } from '../../composables/useCostLineItems';
import type { CostLineItem } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { costlineitems, loading, fetchAll, remove } = useCostLineItems();

const filters = ref({
  project_worksheet_id: { value: null, matchMode: 'contains' },
  cost_type: { value: null, matchMode: 'equals' },
  description: { value: null, matchMode: 'contains' },
  quantity: { value: null, matchMode: 'contains' },
  unit: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedCostLineItem = ref<CostLineItem | null>(null);

const cost_typeOptions = ['labor', 'equipment', 'materials', 'contract', 'other'];

const menuItems = computed(() => {
  if (!selectedCostLineItem.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/costlineitems/${selectedCostLineItem.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/costlineitems/${selectedCostLineItem.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this costlineitem?')) {
          await remove(selectedCostLineItem.value!.id);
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

const toggleMenu = (event: Event, costlineitem: CostLineItem) => {
  selectedCostLineItem.value = costlineitem;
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