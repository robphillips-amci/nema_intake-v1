// Generated: composables/useServices.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Service, CreateServiceRequest, UpdateServiceRequest, PaginatedResponse } from '../types/api-types.js';

export function useServices() {
  const toast = useToast();

  const services = ref<Service[]>([]);
  const currentService = ref<Service | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Service>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/services', { params: filters });
      services.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load services', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Service> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/services/${id}`);
      currentService.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load service', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateServiceRequest): Promise<Service> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/services', data);
      toast.add({ severity: 'success', summary: 'Service created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create service', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateServiceRequest): Promise<Service> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/services/${id}`, data);
      toast.add({ severity: 'success', summary: 'Service updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update service', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/services/${id}`);
      toast.add({ severity: 'success', summary: 'Service deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete service', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };



  return {
    services,
    currentService,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,

  };
}
