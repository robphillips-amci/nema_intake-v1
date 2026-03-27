// Generated: composables/usePersonnels.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Personnel, CreatePersonnelRequest, UpdatePersonnelRequest, PaginatedResponse } from '../types/api-types.js';

export function usePersonnels() {
  const toast = useToast();

  const personnel = ref<Personnel[]>([]);
  const currentPersonnel = ref<Personnel | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Personnel>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/personnel', { params: filters });
      personnel.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load personnel', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Personnel> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/personnel/${id}`);
      currentPersonnel.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load personnel', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreatePersonnelRequest): Promise<Personnel> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/personnel', data);
      toast.add({ severity: 'success', summary: 'Personnel created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create personnel', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdatePersonnelRequest): Promise<Personnel> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/personnel/${id}`, data);
      toast.add({ severity: 'success', summary: 'Personnel updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update personnel', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/personnel/${id}`);
      toast.add({ severity: 'success', summary: 'Personnel deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete personnel', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/personnel/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/personnel/${id}/transitions/${transitionName}`,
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
    personnel,
    currentPersonnel,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    getAuditTrail,
    transition,
  };
}
