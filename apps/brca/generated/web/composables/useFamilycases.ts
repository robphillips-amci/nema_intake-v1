// Generated: composables/useFamilyCases.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { FamilyCase, CreateFamilyCaseRequest, UpdateFamilyCaseRequest, PaginatedResponse } from '../types/api-types.js';

export function useFamilyCases() {
  const toast = useToast();

  const familycases = ref<FamilyCase[]>([]);
  const currentFamilyCase = ref<FamilyCase | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<FamilyCase>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/familycases', { params: filters });
      familycases.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load familycases', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<FamilyCase> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/familycases/${id}`);
      currentFamilyCase.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load familycase', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateFamilyCaseRequest): Promise<FamilyCase> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/familycases', data);
      toast.add({ severity: 'success', summary: 'FamilyCase created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create familycase', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateFamilyCaseRequest): Promise<FamilyCase> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/familycases/${id}`, data);
      toast.add({ severity: 'success', summary: 'FamilyCase updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update familycase', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/familycases/${id}`);
      toast.add({ severity: 'success', summary: 'FamilyCase deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete familycase', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/familycases/${id}/transitions/${transitionName}`,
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
    familycases,
    currentFamilyCase,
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
