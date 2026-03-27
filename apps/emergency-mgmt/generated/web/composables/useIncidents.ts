// Generated: composables/useIncidents.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Incident, CreateIncidentRequest, UpdateIncidentRequest, PaginatedResponse } from '../types/api-types.js';

export function useIncidents() {
  const toast = useToast();

  const incidents = ref<Incident[]>([]);
  const currentIncident = ref<Incident | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Incident>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/incidents', { params: filters });
      incidents.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load incidents', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Incident> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/incidents/${id}`);
      currentIncident.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load incident', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateIncidentRequest): Promise<Incident> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/incidents', data);
      toast.add({ severity: 'success', summary: 'Incident created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create incident', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateIncidentRequest): Promise<Incident> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/incidents/${id}`, data);
      toast.add({ severity: 'success', summary: 'Incident updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update incident', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/incidents/${id}`);
      toast.add({ severity: 'success', summary: 'Incident deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete incident', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(`/api/incidents/${id}/assign`, {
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
    const response = await apiClient.get(`/api/incidents/${id}/assignment-history`);
    return response.data;
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/incidents/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/incidents/${id}/transitions/${transitionName}`,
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
    incidents,
    currentIncident,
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
