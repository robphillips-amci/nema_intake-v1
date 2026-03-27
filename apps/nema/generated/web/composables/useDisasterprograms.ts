// Generated: composables/useDisasterPrograms.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { DisasterProgram, CreateDisasterProgramRequest, UpdateDisasterProgramRequest, PaginatedResponse } from '../types/api-types.js';

export function useDisasterPrograms() {
  const toast = useToast();

  const disasterprograms = ref<DisasterProgram[]>([]);
  const currentDisasterProgram = ref<DisasterProgram | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<DisasterProgram>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/disasterprograms', { params: filters });
      disasterprograms.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load disasterprograms', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<DisasterProgram> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/disasterprograms/${id}`);
      currentDisasterProgram.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load disasterprogram', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateDisasterProgramRequest): Promise<DisasterProgram> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/disasterprograms', data);
      toast.add({ severity: 'success', summary: 'DisasterProgram created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create disasterprogram', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateDisasterProgramRequest): Promise<DisasterProgram> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/disasterprograms/${id}`, data);
      toast.add({ severity: 'success', summary: 'DisasterProgram updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update disasterprogram', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/disasterprograms/${id}`);
      toast.add({ severity: 'success', summary: 'DisasterProgram deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete disasterprogram', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };



  return {
    disasterprograms,
    currentDisasterProgram,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,

  };
}
