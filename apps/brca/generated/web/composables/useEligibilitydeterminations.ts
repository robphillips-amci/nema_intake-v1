// Generated: composables/useEligibilityDeterminations.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { EligibilityDetermination, CreateEligibilityDeterminationRequest, UpdateEligibilityDeterminationRequest, PaginatedResponse } from '../types/api-types.js';

export function useEligibilityDeterminations() {
  const toast = useToast();

  const eligibilitydeterminations = ref<EligibilityDetermination[]>([]);
  const currentEligibilityDetermination = ref<EligibilityDetermination | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<EligibilityDetermination>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/eligibilitydeterminations', { params: filters });
      eligibilitydeterminations.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load eligibilitydeterminations', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<EligibilityDetermination> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/eligibilitydeterminations/${id}`);
      currentEligibilityDetermination.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load eligibilitydetermination', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateEligibilityDeterminationRequest): Promise<EligibilityDetermination> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/eligibilitydeterminations', data);
      toast.add({ severity: 'success', summary: 'EligibilityDetermination created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create eligibilitydetermination', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateEligibilityDeterminationRequest): Promise<EligibilityDetermination> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/eligibilitydeterminations/${id}`, data);
      toast.add({ severity: 'success', summary: 'EligibilityDetermination updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update eligibilitydetermination', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/eligibilitydeterminations/${id}`);
      toast.add({ severity: 'success', summary: 'EligibilityDetermination deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete eligibilitydetermination', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/eligibilitydeterminations/${id}/transitions/${transitionName}`,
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
    eligibilitydeterminations,
    currentEligibilityDetermination,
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
