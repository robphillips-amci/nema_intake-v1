// Generated: composables/useTasks.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Task, CreateTaskRequest, UpdateTaskRequest, PaginatedResponse } from '../types/api-types.js';

export function useTasks() {
  const toast = useToast();

  const tasks = ref<Task[]>([]);
  const currentTask = ref<Task | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Task>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/tasks', { params: filters });
      tasks.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load tasks', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Task> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/tasks/${id}`);
      currentTask.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load task', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateTaskRequest): Promise<Task> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/tasks', data);
      toast.add({ severity: 'success', summary: 'Task created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create task', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/tasks/${id}`, data);
      toast.add({ severity: 'success', summary: 'Task updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update task', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/tasks/${id}`);
      toast.add({ severity: 'success', summary: 'Task deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete task', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/tasks/${id}/transitions/${transitionName}`,
        data
      );
      toast.add({ severity: 'success', summary: 'Transition successful', life: 3000 });
      return response.data;
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.add({
          severity: 'warn',
          summary: 'Invalid transition',
          detail: err.response.data.message,
          life: 5000
        });
      } else {
        toast.add({ severity: 'error', summary: 'Transition failed', life: 5000 });
      }
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    tasks,
    currentTask,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    transition,
  };
}
