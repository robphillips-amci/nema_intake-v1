<!-- Generated: components/documents/DocumentList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>documents</h2>
      <Button
        label="Create Document"
        icon="pi pi-plus"
        @click="router.push('/documents/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="documents"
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
          <Column field="document_number" header="Document Number" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/documents/${data.id}`" class="link">
                {{ data.document_number }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by document number"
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

          <Column field="document_category" header="Document Category" sortable>
            <template #body="{ data }">
              <Tag :value="data.document_category" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="document_categoryOptions"
                @change="filterCallback()"
                placeholder="Filter by document category"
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

          <Column field="file_path" header="File Path" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by file path"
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
import { useDocuments } from '../../composables/useDocuments';
import type { Document } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { documents, loading, fetchAll, remove } = useDocuments();

const filters = ref({
  document_number: { value: null, matchMode: 'contains' },
  document_type: { value: null, matchMode: 'equals' },
  document_category: { value: null, matchMode: 'equals' },
  file_name: { value: null, matchMode: 'contains' },
  file_path: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedDocument = ref<Document | null>(null);

const document_typeOptions = ['id_drivers_license', 'id_state_id', 'birth_certificate', 'social_security_card', 'income_proof_paystub', 'income_proof_tax_return', 'income_proof_benefit_letter', 'immunization_record', 'medical_exam', 'dental_exam', 'iep', 'ifsp', 'consent_photo_video', 'consent_medical_treatment', 'consent_information_sharing', 'consent_background_check', 'application_form', 'enrollment_form', 'home_visit_report', 'inspection_report', 'weatherization_audit', 'weatherization_work_order', 'contractor_invoice', 'lease_agreement', 'income_certification_hud', 'approval_letter', 'denial_letter', 'referral_letter', 'volunteer_agreement', 'background_check_result', 'training_certificate', 'photo_before', 'photo_after', 'other'];
const document_categoryOptions = ['identification', 'income_verification', 'health_medical', 'consent_permission', 'application_enrollment', 'case_notes', 'inspection_audit', 'financial', 'legal', 'correspondence', 'photo', 'other'];

const menuItems = computed(() => {
  if (!selectedDocument.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/documents/${selectedDocument.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/documents/${selectedDocument.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this document?')) {
          await remove(selectedDocument.value!.id);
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

const toggleMenu = (event: Event, document: Document) => {
  selectedDocument.value = document;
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