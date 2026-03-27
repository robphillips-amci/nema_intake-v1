// Generated: composables/useDocumentations.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Documentation, CreateDocumentationRequest, UpdateDocumentationRequest, PaginatedResponse } from '../types/api-types.js';

export function useDocumentations() {
  const toast = useToast();

  const documentations = ref<Documentation[]>([]);
  const currentDocumentation = ref<Documentation | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Documentation>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/documentations', { params: filters });
      documentations.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load documentations', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Documentation> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/documentations/${id}`);
      currentDocumentation.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load documentation', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateDocumentationRequest): Promise<Documentation> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/documentations', data);
      toast.add({ severity: 'success', summary: 'Documentation created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create documentation', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateDocumentationRequest): Promise<Documentation> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/documentations/${id}`, data);
      toast.add({ severity: 'success', summary: 'Documentation updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update documentation', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/documentations/${id}`);
      toast.add({ severity: 'success', summary: 'Documentation deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete documentation', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/documentations/${id}/audit`);
    return response.data;
  };

  return {
    documentations,
    currentDocumentation,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    getAuditTrail,
  };
}
