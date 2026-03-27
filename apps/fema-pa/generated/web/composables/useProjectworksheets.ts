// Generated: composables/useProjectWorksheets.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { ProjectWorksheet, CreateProjectWorksheetRequest, UpdateProjectWorksheetRequest, PaginatedResponse } from '../types/api-types.js';

export function useProjectWorksheets() {
  const toast = useToast();

  const projectworksheets = ref<ProjectWorksheet[]>([]);
  const currentProjectWorksheet = ref<ProjectWorksheet | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<ProjectWorksheet>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/projectworksheets', { params: filters });
      projectworksheets.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load projectworksheets', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<ProjectWorksheet> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/projectworksheets/${id}`);
      currentProjectWorksheet.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load projectworksheet', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateProjectWorksheetRequest): Promise<ProjectWorksheet> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/projectworksheets', data);
      toast.add({ severity: 'success', summary: 'ProjectWorksheet created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create projectworksheet', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateProjectWorksheetRequest): Promise<ProjectWorksheet> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/projectworksheets/${id}`, data);
      toast.add({ severity: 'success', summary: 'ProjectWorksheet updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update projectworksheet', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/projectworksheets/${id}`);
      toast.add({ severity: 'success', summary: 'ProjectWorksheet deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete projectworksheet', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(`/api/projectworksheets/${id}/assign`, {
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
    const response = await apiClient.get(`/api/projectworksheets/${id}/assignment-history`);
    return response.data;
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/projectworksheets/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/projectworksheets/${id}/transitions/${transitionName}`,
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
    projectworksheets,
    currentProjectWorksheet,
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
