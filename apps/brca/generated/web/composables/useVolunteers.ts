// Generated: composables/useVolunteers.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Volunteer, CreateVolunteerRequest, UpdateVolunteerRequest, PaginatedResponse } from '../types/api-types.js';

export function useVolunteers() {
  const toast = useToast();

  const volunteers = ref<Volunteer[]>([]);
  const currentVolunteer = ref<Volunteer | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Volunteer>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/volunteers', { params: filters });
      volunteers.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load volunteers', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Volunteer> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/volunteers/${id}`);
      currentVolunteer.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load volunteer', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateVolunteerRequest): Promise<Volunteer> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/volunteers', data);
      toast.add({ severity: 'success', summary: 'Volunteer created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create volunteer', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateVolunteerRequest): Promise<Volunteer> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/volunteers/${id}`, data);
      toast.add({ severity: 'success', summary: 'Volunteer updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update volunteer', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/volunteers/${id}`);
      toast.add({ severity: 'success', summary: 'Volunteer deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete volunteer', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/volunteers/${id}/transitions/${transitionName}`,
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
    volunteers,
    currentVolunteer,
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
