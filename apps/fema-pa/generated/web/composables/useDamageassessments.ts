// Generated: composables/useDamageAssessments.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { DamageAssessment, CreateDamageAssessmentRequest, UpdateDamageAssessmentRequest, PaginatedResponse } from '../types/api-types.js';

export function useDamageAssessments() {
  const toast = useToast();

  const damageassessments = ref<DamageAssessment[]>([]);
  const currentDamageAssessment = ref<DamageAssessment | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<DamageAssessment>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/damageassessments', { params: filters });
      damageassessments.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load damageassessments', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<DamageAssessment> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/damageassessments/${id}`);
      currentDamageAssessment.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load damageassessment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateDamageAssessmentRequest): Promise<DamageAssessment> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/damageassessments', data);
      toast.add({ severity: 'success', summary: 'DamageAssessment created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create damageassessment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateDamageAssessmentRequest): Promise<DamageAssessment> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/damageassessments/${id}`, data);
      toast.add({ severity: 'success', summary: 'DamageAssessment updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update damageassessment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/damageassessments/${id}`);
      toast.add({ severity: 'success', summary: 'DamageAssessment deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete damageassessment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(`/api/damageassessments/${id}/assign`, {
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
    const response = await apiClient.get(`/api/damageassessments/${id}/assignment-history`);
    return response.data;
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/damageassessments/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/damageassessments/${id}/transitions/${transitionName}`,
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
    damageassessments,
    currentDamageAssessment,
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
