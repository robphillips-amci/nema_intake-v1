<!-- Generated: components/disasterprograms/DisasterProgramList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>disasterprograms</h2>
      <Button
        label="Create DisasterProgram"
        icon="pi pi-plus"
        @click="router.push('/disasterprograms/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="disasterprograms"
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
              <RouterLink :to="`/disasterprograms/${data.id}`" class="link">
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

          <Column field="is_active" header="Is Active" sortable>
            <template #body="{ data }">
              <Tag :value="data.is_active ? 'Yes' : 'No'" :severity="data.is_active ? 'success' : 'secondary'" />
            </template>
          </Column>

          <Column field="funding_available" header="Funding Available" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by funding available"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="funding_used" header="Funding Used" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by funding used"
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
import { useDisasterPrograms } from '../../composables/useDisasterPrograms';
import type { DisasterProgram } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { disasterprograms, loading, fetchAll, remove } = useDisasterPrograms();

const filters = ref({
  disaster_event_id: { value: null, matchMode: 'contains' },
  program_id: { value: null, matchMode: 'contains' },
  funding_available: { value: null, matchMode: 'contains' },
  funding_used: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedDisasterProgram = ref<DisasterProgram | null>(null);



const menuItems = computed(() => {
  if (!selectedDisasterProgram.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/disasterprograms/${selectedDisasterProgram.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/disasterprograms/${selectedDisasterProgram.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this disasterprogram?')) {
          await remove(selectedDisasterProgram.value!.id);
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

const toggleMenu = (event: Event, disasterprogram: DisasterProgram) => {
  selectedDisasterProgram.value = disasterprogram;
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