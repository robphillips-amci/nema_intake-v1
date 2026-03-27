// Generated: composables/useEquipments.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Equipment, CreateEquipmentRequest, UpdateEquipmentRequest, PaginatedResponse } from '../types/api-types.js';

export function useEquipments() {
  const toast = useToast();

  const equipment = ref<Equipment[]>([]);
  const currentEquipment = ref<Equipment | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Equipment>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/equipment', { params: filters });
      equipment.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load equipment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Equipment> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/equipment/${id}`);
      currentEquipment.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load equipment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateEquipmentRequest): Promise<Equipment> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/equipment', data);
      toast.add({ severity: 'success', summary: 'Equipment created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create equipment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateEquipmentRequest): Promise<Equipment> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/equipment/${id}`, data);
      toast.add({ severity: 'success', summary: 'Equipment updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update equipment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/equipment/${id}`);
      toast.add({ severity: 'success', summary: 'Equipment deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete equipment', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/equipment/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/equipment/${id}/transitions/${transitionName}`,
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
    equipment,
    currentEquipment,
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
