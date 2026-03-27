// Generated: composables/useDocumentVersions.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { DocumentVersion, CreateDocumentVersionRequest, UpdateDocumentVersionRequest, PaginatedResponse } from '../types/api-types.js';

export function useDocumentVersions() {
  const toast = useToast();

  const documentversions = ref<DocumentVersion[]>([]);
  const currentDocumentVersion = ref<DocumentVersion | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<DocumentVersion>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/documentversions', { params: filters });
      documentversions.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load documentversions', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<DocumentVersion> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/documentversions/${id}`);
      currentDocumentVersion.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load documentversion', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateDocumentVersionRequest): Promise<DocumentVersion> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/documentversions', data);
      toast.add({ severity: 'success', summary: 'DocumentVersion created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create documentversion', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateDocumentVersionRequest): Promise<DocumentVersion> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/documentversions/${id}`, data);
      toast.add({ severity: 'success', summary: 'DocumentVersion updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update documentversion', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/documentversions/${id}`);
      toast.add({ severity: 'success', summary: 'DocumentVersion deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete documentversion', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/documentversions/${id}/audit`);
    return response.data;
  };

  return {
    documentversions,
    currentDocumentVersion,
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
