<!-- Generated: components/tasks/TaskList.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>tasks</h2>
      <Button
        label="Create Task"
        icon="pi pi-plus"
        @click="router.push('/tasks/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="tasks"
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
          <Column field="subject" header="Subject" sortable>
            <template #body="{ data }">
              <RouterLink :to="`/tasks/${data.id}`" class="link">
                {{ data.subject }}
              </RouterLink>
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by subject"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="task_number" header="Task Number" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by task number"
                class="p-column-filter"
              />
            </template>
          </Column>

          <Column field="task_type" header="Task Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.task_type" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="task_typeOptions"
                @change="filterCallback()"
                placeholder="Filter by task type"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>

          <Column field="priority" header="Priority" sortable>
            <template #body="{ data }">
              <Tag :value="data.priority" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="priorityOptions"
                @change="filterCallback()"
                placeholder="Filter by priority"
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
import { useTasks } from '../../composables/useTasks';
import type { Task } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

const router = useRouter();
const { tasks, loading, fetchAll, remove } = useTasks();

const filters = ref({
  task_number: { value: null, matchMode: 'contains' },
  subject: { value: null, matchMode: 'contains' },
  task_type: { value: null, matchMode: 'equals' },
  priority: { value: null, matchMode: 'equals' },
  status: { value: null, matchMode: 'equals' }
});

const totalRecords = ref(0);
const currentPage = ref(1);
const sortField = ref<string | null>(null);
const sortOrder = ref<number | null>(null);
const menu = ref();
const selectedTask = ref<Task | null>(null);

const task_typeOptions = ['follow_up', 'documentation', 'recertification', 'inspection', 'home_visit', 'appointment_scheduling', 'approval_required', 'deadline_approaching', 'system_generated', 'manual'];
const priorityOptions = ['low', 'normal', 'high', 'urgent'];
const statusOptions = ['pending', 'in_progress', 'waiting', 'completed', 'cancelled'];

const menuItems = computed(() => {
  if (!selectedTask.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(`/tasks/${selectedTask.value!.id}`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(`/tasks/${selectedTask.value!.id}/edit`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this task?')) {
          await remove(selectedTask.value!.id);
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

const toggleMenu = (event: Event, task: Task) => {
  selectedTask.value = task;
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