// Generated: composables/useSurvivors.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Survivor, CreateSurvivorRequest, UpdateSurvivorRequest, PaginatedResponse } from '../types/api-types.js';

export function useSurvivors() {
  const toast = useToast();

  const survivors = ref<Survivor[]>([]);
  const currentSurvivor = ref<Survivor | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Survivor>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/survivors', { params: filters });
      survivors.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load survivors', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Survivor> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/survivors/${id}`);
      currentSurvivor.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load survivor', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateSurvivorRequest): Promise<Survivor> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/survivors', data);
      toast.add({ severity: 'success', summary: 'Survivor created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create survivor', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateSurvivorRequest): Promise<Survivor> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/survivors/${id}`, data);
      toast.add({ severity: 'success', summary: 'Survivor updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update survivor', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/survivors/${id}`);
      toast.add({ severity: 'success', summary: 'Survivor deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete survivor', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };



  return {
    survivors,
    currentSurvivor,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,

  };
}
