// Generated: composables/useChildcareEnrollments.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { ChildcareEnrollment, CreateChildcareEnrollmentRequest, UpdateChildcareEnrollmentRequest, PaginatedResponse } from '../types/api-types.js';

export function useChildcareEnrollments() {
  const toast = useToast();

  const childcareenrollments = ref<ChildcareEnrollment[]>([]);
  const currentChildcareEnrollment = ref<ChildcareEnrollment | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<ChildcareEnrollment>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/childcareenrollments', { params: filters });
      childcareenrollments.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load childcareenrollments', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<ChildcareEnrollment> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/childcareenrollments/${id}`);
      currentChildcareEnrollment.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load childcareenrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateChildcareEnrollmentRequest): Promise<ChildcareEnrollment> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/childcareenrollments', data);
      toast.add({ severity: 'success', summary: 'ChildcareEnrollment created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create childcareenrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateChildcareEnrollmentRequest): Promise<ChildcareEnrollment> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/childcareenrollments/${id}`, data);
      toast.add({ severity: 'success', summary: 'ChildcareEnrollment updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update childcareenrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/childcareenrollments/${id}`);
      toast.add({ severity: 'success', summary: 'ChildcareEnrollment deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete childcareenrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/childcareenrollments/${id}/transitions/${transitionName}`,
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
    childcareenrollments,
    currentChildcareEnrollment,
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
