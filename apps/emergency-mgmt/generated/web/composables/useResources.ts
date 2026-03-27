// Generated: composables/useResources.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Resource, CreateResourceRequest, UpdateResourceRequest, PaginatedResponse } from '../types/api-types.js';

export function useResources() {
  const toast = useToast();

  const resources = ref<Resource[]>([]);
  const currentResource = ref<Resource | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Resource>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/resources', { params: filters });
      resources.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load resources', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Resource> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/resources/${id}`);
      currentResource.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load resource', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateResourceRequest): Promise<Resource> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/resources', data);
      toast.add({ severity: 'success', summary: 'Resource created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create resource', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateResourceRequest): Promise<Resource> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/resources/${id}`, data);
      toast.add({ severity: 'success', summary: 'Resource updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update resource', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/resources/${id}`);
      toast.add({ severity: 'success', summary: 'Resource deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete resource', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(`/api/resources/${id}/assign`, {
        assigned_to: assignedTo,
        notes,
      });
      toast.add({ severity: 'success', summary: 'Assigned successfully', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Assignment failed', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAssignmentHistory = async (id: string) => {
    const response = await apiClient.get(`/api/resources/${id}/assignment-history`);
    return response.data;
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/resources/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/resources/${id}/transitions/${transitionName}`,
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
    resources,
    currentResource,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    assign,
    getAssignmentHistory,
    getAuditTrail,
    transition,
  };
}
