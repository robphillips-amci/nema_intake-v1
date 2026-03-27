// Generated: composables/useResponders.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Responder, CreateResponderRequest, UpdateResponderRequest, PaginatedResponse } from '../types/api-types.js';

export function useResponders() {
  const toast = useToast();

  const responders = ref<Responder[]>([]);
  const currentResponder = ref<Responder | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Responder>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/responders', { params: filters });
      responders.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load responders', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Responder> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/responders/${id}`);
      currentResponder.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load responder', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateResponderRequest): Promise<Responder> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/responders', data);
      toast.add({ severity: 'success', summary: 'Responder created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create responder', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateResponderRequest): Promise<Responder> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/responders/${id}`, data);
      toast.add({ severity: 'success', summary: 'Responder updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update responder', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/responders/${id}`);
      toast.add({ severity: 'success', summary: 'Responder deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete responder', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/responders/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/responders/${id}/transitions/${transitionName}`,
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
    responders,
    currentResponder,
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
