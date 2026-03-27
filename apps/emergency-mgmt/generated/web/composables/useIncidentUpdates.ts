// Generated: composables/useIncidentUpdates.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { IncidentUpdate, CreateIncidentUpdateRequest, UpdateIncidentUpdateRequest, PaginatedResponse } from '../types/api-types.js';

export function useIncidentUpdates() {
  const toast = useToast();

  const incidentupdates = ref<IncidentUpdate[]>([]);
  const currentIncidentUpdate = ref<IncidentUpdate | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<IncidentUpdate>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/incidentupdates', { params: filters });
      incidentupdates.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load incidentupdates', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<IncidentUpdate> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/incidentupdates/${id}`);
      currentIncidentUpdate.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load incidentupdate', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateIncidentUpdateRequest): Promise<IncidentUpdate> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/incidentupdates', data);
      toast.add({ severity: 'success', summary: 'IncidentUpdate created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create incidentupdate', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateIncidentUpdateRequest): Promise<IncidentUpdate> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/incidentupdates/${id}`, data);
      toast.add({ severity: 'success', summary: 'IncidentUpdate updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update incidentupdate', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/incidentupdates/${id}`);
      toast.add({ severity: 'success', summary: 'IncidentUpdate deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete incidentupdate', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/incidentupdates/${id}/audit`);
    return response.data;
  };

  return {
    incidentupdates,
    currentIncidentUpdate,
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
