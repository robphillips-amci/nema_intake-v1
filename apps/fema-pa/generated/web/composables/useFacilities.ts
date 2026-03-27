// Generated: composables/useFacilitys.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Facility, CreateFacilityRequest, UpdateFacilityRequest, PaginatedResponse } from '../types/api-types.js';

export function useFacilitys() {
  const toast = useToast();

  const facilities = ref<Facility[]>([]);
  const currentFacility = ref<Facility | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Facility>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/facilities', { params: filters });
      facilities.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load facilities', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Facility> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/facilities/${id}`);
      currentFacility.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load facility', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateFacilityRequest): Promise<Facility> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/facilities', data);
      toast.add({ severity: 'success', summary: 'Facility created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create facility', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateFacilityRequest): Promise<Facility> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/facilities/${id}`, data);
      toast.add({ severity: 'success', summary: 'Facility updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update facility', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/facilities/${id}`);
      toast.add({ severity: 'success', summary: 'Facility deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete facility', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/facilities/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/facilities/${id}/transitions/${transitionName}`,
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
    facilities,
    currentFacility,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    getAuditTrail,
    transition,
  };
}
