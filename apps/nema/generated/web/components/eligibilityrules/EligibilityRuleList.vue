<!-- Generated: components/eligibilityrules/EligibilityRuleList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>eligibilityrules</h2>
      <Button
        label="Create EligibilityRule"
        icon="pi pi-plus"
        @click="router.push('/eligibilityrules/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="eligibilityrules"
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
              <RouterLink :to="`/eligibilityrules/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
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

          <Column field="rule_code" header="Rule Code" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by rule code"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="name" header="Name" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by name"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="applies_to" header="Applies To" sortable>
            <template #body="{ data }">
              <Tag :value="data.applies_to" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="applies_toOptions"
                @change="filterCallback()"
                placeholder="Filter by applies to"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="field_path" header="Field Path" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by field path"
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
import { useEligibilityRules } from '../../composables/useEligibilityRules';
import type { EligibilityRule } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { eligibilityrules, loading, fetchAll, remove } = useEligibilityRules();

const filters = ref({
  program_id: { value: null, matchMode: 'contains' },
  rule_code: { value: null, matchMode: 'contains' },
  name: { value: null, matchMode: 'contains' },
  applies_to: { value: null, matchMode: 'equals' },
  field_path: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedEligibilityRule = ref<EligibilityRule | null>(null);

const applies_toOptions = ['household', 'individual', 'disaster'];

const menuItems = computed(() => {
  if (!selectedEligibilityRule.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/eligibilityrules/${selectedEligibilityRule.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/eligibilityrules/${selectedEligibilityRule.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this eligibilityrule?')) {
          await remove(selectedEligibilityRule.value!.id);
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

const toggleMenu = (event: Event, eligibilityrule: EligibilityRule) => {
  selectedEligibilityRule.value = eligibilityrule;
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