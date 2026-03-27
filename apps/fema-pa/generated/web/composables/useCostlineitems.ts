// Generated: composables/useCostLineItems.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { CostLineItem, CreateCostLineItemRequest, UpdateCostLineItemRequest, PaginatedResponse } from '../types/api-types.js';

export function useCostLineItems() {
  const toast = useToast();

  const costlineitems = ref<CostLineItem[]>([]);
  const currentCostLineItem = ref<CostLineItem | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<CostLineItem>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/costlineitems', { params: filters });
      costlineitems.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load costlineitems', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<CostLineItem> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/costlineitems/${id}`);
      currentCostLineItem.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load costlineitem', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateCostLineItemRequest): Promise<CostLineItem> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/costlineitems', data);
      toast.add({ severity: 'success', summary: 'CostLineItem created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create costlineitem', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateCostLineItemRequest): Promise<CostLineItem> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/costlineitems/${id}`, data);
      toast.add({ severity: 'success', summary: 'CostLineItem updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update costlineitem', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/costlineitems/${id}`);
      toast.add({ severity: 'success', summary: 'CostLineItem deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete costlineitem', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/costlineitems/${id}/audit`);
    return response.data;
  };

  return {
    costlineitems,
    currentCostLineItem,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    getAuditTrail,
  };
}
