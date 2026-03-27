// Generated: composables/useWeatherizationProjects.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { WeatherizationProject, CreateWeatherizationProjectRequest, UpdateWeatherizationProjectRequest, PaginatedResponse } from '../types/api-types.js';

export function useWeatherizationProjects() {
  const toast = useToast();

  const weatherizationprojects = ref<WeatherizationProject[]>([]);
  const currentWeatherizationProject = ref<WeatherizationProject | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<WeatherizationProject>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/weatherizationprojects', { params: filters });
      weatherizationprojects.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load weatherizationprojects', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<WeatherizationProject> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/weatherizationprojects/${id}`);
      currentWeatherizationProject.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load weatherizationproject', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateWeatherizationProjectRequest): Promise<WeatherizationProject> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/weatherizationprojects', data);
      toast.add({ severity: 'success', summary: 'WeatherizationProject created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create weatherizationproject', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateWeatherizationProjectRequest): Promise<WeatherizationProject> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/weatherizationprojects/${id}`, data);
      toast.add({ severity: 'success', summary: 'WeatherizationProject updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update weatherizationproject', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/weatherizationprojects/${id}`);
      toast.add({ severity: 'success', summary: 'WeatherizationProject deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete weatherizationproject', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/weatherizationprojects/${id}/transitions/${transitionName}`,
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
    weatherizationprojects,
    currentWeatherizationProject,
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
