<!-- Generated: components/teams/TeamList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>teams</h2>
      <Button
        label="Create Team"
        icon="pi pi-plus"
        @click="router.push('/teams/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="teams"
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
              <RouterLink :to="`/teams/${data.id}`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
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

          <Column field="type" header="Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="typeOptions"
                @change="filterCallback()"
                placeholder="Filter by type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="leader_ref" header="Leader Ref" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by leader ref"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="member_count" header="Member Count" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by member count"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="location_ref" header="Location Ref" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by location ref"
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
import { useTeams } from '../../composables/useTeams';
import type { Team } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { teams, loading, fetchAll, remove } = useTeams();

const filters = ref({
  name: { value: null, matchMode: 'contains' },
  type: { value: null, matchMode: 'equals' },
  leader_ref: { value: null, matchMode: 'contains' },
  member_count: { value: null, matchMode: 'contains' },
  location_ref: { value: null, matchMode: 'contains' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selectedTeam = ref<Team | null>(null);

const typeOptions = ['fire', 'medical', 'rescue', 'hazmat', 'command'];

const menuItems = computed(() => {
  if (!selectedTeam.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/teams/${selectedTeam.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/teams/${selectedTeam.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this team?')) {
          await remove(selectedTeam.value!.id);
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

const toggleMenu = (event: Event, team: Team) => {
  selectedTeam.value = team;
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