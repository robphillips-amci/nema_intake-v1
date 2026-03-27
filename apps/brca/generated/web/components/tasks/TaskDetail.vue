<!-- Generated: components/tasks/TaskDetail.vue -->
<template>
  <div v-if="task" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ task.description }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/tasks/${task.id}/edit`)"
        />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          @click="handleDelete"
          :loading="loading"
        />
      </div>
    </div>

    <div class="detail-grid">
      <Card class="detail-card">
        <template #title>Details</template>
        <template #content>
          <div class="detail-fields">
            <div class="detail-field">
              <label>Task Number</label>
              <span>{{ task.task_number }}</span>
            </div>

            <div class="detail-field">
              <label>Subject</label>
              <span>{{ task.subject }}</span>
            </div>

            <div class="detail-field">
              <label>Task Type</label>
              <Tag :value="task.task_type" />
            </div>

            <div class="detail-field">
              <label>Priority</label>
              <Tag :value="task.priority" />
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="task.status" />
            </div>

            <div class="detail-field">
              <label>Created Date</label>
              <span>{{ new Date(task.created_date).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Due Date</label>
              <span>{{ new Date(task.due_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Days Until Due</label>
              <span>{{ task.days_until_due }}</span>
            </div>

            <div class="detail-field">
              <label>Overdue</label>
              <Tag :value="task.overdue ? 'Yes' : 'No'" :severity="task.overdue ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Completed Date</label>
              <span>{{ new Date(task.completed_date).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Completed By</label>
              <span>{{ task.completed_by }}</span>
            </div>

            <div class="detail-field">
              <label>Escalated</label>
              <Tag :value="task.escalated ? 'Yes' : 'No'" :severity="task.escalated ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Escalated To</label>
              <span>{{ task.escalated_to }}</span>
            </div>

            <div class="detail-field">
              <label>Escalation Date</label>
              <span>{{ new Date(task.escalation_date).toLocaleString() }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <TaskLifecycleActions
            :task="task"
            @transition="handleTransition"
          />
        </template>
      </Card>




    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested task could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useTasks } from '../../composables/useTasks';
import type { Task } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import TaskLifecycleActions from './TaskLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useTasks();

const task = ref<Task | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  task.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this task?')) return;

  await remove(task.value!.id);
  router.push('/tasks');
};

const handleTransition = async () => {
  await loadData();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.entity-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.detail-header h2 {
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

.detail-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-field label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.detail-field span {
  color: var(--text-color);
}

.assignment-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading,
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}
</style>
