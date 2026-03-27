<!-- Generated: components/specialconsiderations/SpecialConsiderationList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>specialconsiderations</h2>
      <Button
        label="Create SpecialConsideration"
        icon="pi pi-plus"
        @click="router.push('/specialconsiderations/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="specialconsiderations"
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
              <RouterLink :to="`/specialconsiderations/${data.id}`" class="link">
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

          <Column field="consideration_type" header="Consideration Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.consideration_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="consideration_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by consideration type"
                class="p-column-filter"
                showClear
              />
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

          <Column field="auto_generated" header="Auto Generated" sortable>
            <template #body="{ data }">
              <Tag :value="data.auto_generated ? 'Yes' : 'No'" :severity="data.auto_generated ? 'success' : 'secondary'" />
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
import { useSpecialConsiderations } from '../../composables/useSpecialConsiderations';
import type { SpecialConsideration } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { specialconsiderations, loading, fetchAll, remove } = useSpecialConsiderations();

const filters = ref({
  project_worksheet_id: { value: null, matchMode: 'contains' },
  consideration_type: { value: null, matchMode: 'equals' },
  status: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedSpecialConsideration = ref<SpecialConsideration | null>(null);

const consideration_typeOptions = ['insurance', 'floodplain', 'historic_property', 'environmental', 'procurement'];
const statusOptions = ['flagged', 'under_review', 'cleared', 'requires_action'];

const menuItems = computed(() => {
  if (!selectedSpecialConsideration.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/specialconsiderations/${selectedSpecialConsideration.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/specialconsiderations/${selectedSpecialConsideration.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this specialconsideration?')) {
          await remove(selectedSpecialConsideration.value!.id);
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

const toggleMenu = (event: Event, specialconsideration: SpecialConsideration) => {
  selectedSpecialConsideration.value = specialconsideration;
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