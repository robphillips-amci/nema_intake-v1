<!-- Generated: components/assistances/AssistanceList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>assistances</h2>
      <Button
        label="Create Assistance"
        icon="pi pi-plus"
        @click="router.push('/assistances/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="assistances"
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
              <RouterLink :to="`/assistances/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
            </template>
          </Column>

          <Column field="disaster_event_id" header="Disaster Event Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by disaster event id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="survivor_household_id" header="Survivor Household Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by survivor household id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="program_id" header="Program Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by program id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="eligibility_determination_id" header="Eligibility Determination Id" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by eligibility determination id"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="assistance_number" header="Assistance Number" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by assistance number"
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
import { useAssistances } from '../../composables/useAssistances';
import type { Assistance } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { assistances, loading, fetchAll, remove } = useAssistances();

const filters = ref({
  disaster_event_id: { value: null, matchMode: 'contains' },
  survivor_household_id: { value: null, matchMode: 'contains' },
  program_id: { value: null, matchMode: 'contains' },
  eligibility_determination_id: { value: null, matchMode: 'contains' },
  assistance_number: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedAssistance = ref<Assistance | null>(null);



const menuItems = computed(() => {
  if (!selectedAssistance.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/assistances/${selectedAssistance.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/assistances/${selectedAssistance.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this assistance?')) {
          await remove(selectedAssistance.value!.id);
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

const toggleMenu = (event: Event, assistance: Assistance) => {
  selectedAssistance.value = assistance;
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