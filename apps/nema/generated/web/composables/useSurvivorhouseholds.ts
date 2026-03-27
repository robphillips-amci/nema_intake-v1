// Generated: composables/useSurvivorHouseholds.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { SurvivorHousehold, CreateSurvivorHouseholdRequest, UpdateSurvivorHouseholdRequest, PaginatedResponse } from '../types/api-types.js';

export function useSurvivorHouseholds() {
  const toast = useToast();

  const survivorhouseholds = ref<SurvivorHousehold[]>([]);
  const currentSurvivorHousehold = ref<SurvivorHousehold | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<SurvivorHousehold>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/survivorhouseholds', { params: filters });
      survivorhouseholds.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load survivorhouseholds', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<SurvivorHousehold> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/survivorhouseholds/${id}`);
      currentSurvivorHousehold.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load survivorhousehold', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateSurvivorHouseholdRequest): Promise<SurvivorHousehold> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/survivorhouseholds', data);
      toast.add({ severity: 'success', summary: 'SurvivorHousehold created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create survivorhousehold', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateSurvivorHouseholdRequest): Promise<SurvivorHousehold> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/survivorhouseholds/${id}`, data);
      toast.add({ severity: 'success', summary: 'SurvivorHousehold updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update survivorhousehold', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/survivorhouseholds/${id}`);
      toast.add({ severity: 'success', summary: 'SurvivorHousehold deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete survivorhousehold', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/survivorhouseholds/${id}/transitions/${transitionName}`,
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
    survivorhouseholds,
    currentSurvivorHousehold,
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
