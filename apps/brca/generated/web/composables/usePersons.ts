// Generated: composables/usePersons.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Person, CreatePersonRequest, UpdatePersonRequest, PaginatedResponse } from '../types/api-types.js';

export function usePersons() {
  const toast = useToast();

  const persons = ref<Person[]>([]);
  const currentPerson = ref<Person | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Person>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/people', { params: filters });
      persons.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load persons', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Person> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/people/${id}`);
      currentPerson.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load person', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreatePersonRequest): Promise<Person> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/people', data);
      toast.add({ severity: 'success', summary: 'Person created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create person', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdatePersonRequest): Promise<Person> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/people/${id}`, data);
      toast.add({ severity: 'success', summary: 'Person updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update person', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/people/${id}`);
      toast.add({ severity: 'success', summary: 'Person deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete person', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchByHousehold = async (householdId: string): Promise<Person[]> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get(`/api/people/household/${householdId}`);
      persons.value = response.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load household members', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    persons,
    currentPerson,
    loading,
    error,
    fetchAll,
    fetchOne,
    fetchByHousehold,
    create,
    update,
    remove,

  };
}
