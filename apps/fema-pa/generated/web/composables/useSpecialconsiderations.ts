// Generated: composables/useSpecialConsiderations.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { SpecialConsideration, CreateSpecialConsiderationRequest, UpdateSpecialConsiderationRequest, PaginatedResponse } from '../types/api-types.js';

export function useSpecialConsiderations() {
  const toast = useToast();

  const specialconsiderations = ref<SpecialConsideration[]>([]);
  const currentSpecialConsideration = ref<SpecialConsideration | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<SpecialConsideration>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/specialconsiderations', { params: filters });
      specialconsiderations.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load specialconsiderations', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<SpecialConsideration> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/specialconsiderations/${id}`);
      currentSpecialConsideration.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load specialconsideration', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateSpecialConsiderationRequest): Promise<SpecialConsideration> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/specialconsiderations', data);
      toast.add({ severity: 'success', summary: 'SpecialConsideration created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create specialconsideration', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateSpecialConsiderationRequest): Promise<SpecialConsideration> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/specialconsiderations/${id}`, data);
      toast.add({ severity: 'success', summary: 'SpecialConsideration updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update specialconsideration', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/specialconsiderations/${id}`);
      toast.add({ severity: 'success', summary: 'SpecialConsideration deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete specialconsideration', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/specialconsiderations/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/specialconsiderations/${id}/transitions/${transitionName}`,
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
    specialconsiderations,
    currentSpecialConsideration,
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
