// Generated: composables/useEnrollments.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Enrollment, CreateEnrollmentRequest, UpdateEnrollmentRequest, PaginatedResponse } from '../types/api-types.js';

export function useEnrollments() {
  const toast = useToast();

  const enrollments = ref<Enrollment[]>([]);
  const currentEnrollment = ref<Enrollment | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Enrollment>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/enrollments', { params: filters });
      enrollments.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load enrollments', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Enrollment> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/enrollments/${id}`);
      currentEnrollment.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load enrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateEnrollmentRequest): Promise<Enrollment> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/enrollments', data);
      toast.add({ severity: 'success', summary: 'Enrollment created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create enrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateEnrollmentRequest): Promise<Enrollment> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/enrollments/${id}`, data);
      toast.add({ severity: 'success', summary: 'Enrollment updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update enrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/enrollments/${id}`);
      toast.add({ severity: 'success', summary: 'Enrollment deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete enrollment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/enrollments/${id}/transitions/${transitionName}`,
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
    enrollments,
    currentEnrollment,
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
