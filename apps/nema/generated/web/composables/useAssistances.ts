// Generated: composables/useAssistances.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Assistance, CreateAssistanceRequest, UpdateAssistanceRequest, PaginatedResponse } from '../types/api-types.js';

export function useAssistances() {
  const toast = useToast();

  const assistances = ref<Assistance[]>([]);
  const currentAssistance = ref<Assistance | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Assistance>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/assistances', { params: filters });
      assistances.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load assistances', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Assistance> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/assistances/${id}`);
      currentAssistance.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load assistance', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateAssistanceRequest): Promise<Assistance> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/assistances', data);
      toast.add({ severity: 'success', summary: 'Assistance created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create assistance', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateAssistanceRequest): Promise<Assistance> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/assistances/${id}`, data);
      toast.add({ severity: 'success', summary: 'Assistance updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update assistance', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/assistances/${id}`);
      toast.add({ severity: 'success', summary: 'Assistance deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete assistance', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };



  return {
    assistances,
    currentAssistance,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,

  };
}
