<!-- Generated: components/documentations/DocumentationList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>documentations</h2>
      <Button
        label="Create Documentation"
        icon="pi pi-plus"
        @click="router.push('/documentations/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="documentations"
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
              <RouterLink :to="`/documentations/${data.id}`" class="link">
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

          <Column field="document_type" header="Document Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.document_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="document_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by document type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="file_name" header="File Name" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by file name"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="file_reference" header="File Reference" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by file reference"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="upload_date" header="Upload Date" sortable>
            <template #body="{ data }">
              {{ formatDate(data.upload_date) }}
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
import { useDocumentations } from '../../composables/useDocumentations';
import type { Documentation } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { documentations, loading, fetchAll, remove } = useDocumentations();

const filters = ref({
  project_worksheet_id: { value: null, matchMode: 'contains' },
  document_type: { value: null, matchMode: 'equals' },
  file_name: { value: null, matchMode: 'contains' },
  file_reference: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedDocumentation = ref<Documentation | null>(null);

const document_typeOptions = ['invoice', 'payroll', 'timesheets', 'photos', 'contracts', 'force_account', 'insurance_policy', 'procurement', 'other'];

const menuItems = computed(() => {
  if (!selectedDocumentation.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/documentations/${selectedDocumentation.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/documentations/${selectedDocumentation.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this documentation?')) {
          await remove(selectedDocumentation.value!.id);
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

const toggleMenu = (event: Event, documentation: Documentation) => {
  selectedDocumentation.value = documentation;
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