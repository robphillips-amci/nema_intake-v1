// Generated: composables/useIntakeApplications.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { IntakeApplication, CreateIntakeApplicationRequest, UpdateIntakeApplicationRequest, PaginatedResponse } from '../types/api-types.js';

export function useIntakeApplications() {
  const toast = useToast();

  const intakeapplications = ref<IntakeApplication[]>([]);
  const currentIntakeApplication = ref<IntakeApplication | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<IntakeApplication>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/intakeapplications', { params: filters });
      intakeapplications.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load intakeapplications', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<IntakeApplication> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/intakeapplications/${id}`);
      currentIntakeApplication.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load intakeapplication', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateIntakeApplicationRequest): Promise<IntakeApplication> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/intakeapplications', data);
      toast.add({ severity: 'success', summary: 'IntakeApplication created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create intakeapplication', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateIntakeApplicationRequest): Promise<IntakeApplication> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/intakeapplications/${id}`, data);
      toast.add({ severity: 'success', summary: 'IntakeApplication updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update intakeapplication', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/intakeapplications/${id}`);
      toast.add({ severity: 'success', summary: 'IntakeApplication deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete intakeapplication', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/intakeapplications/${id}/transitions/${transitionName}`,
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
    intakeapplications,
    currentIntakeApplication,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    transition,
  };
}
