// Generated: composables/useEligibilityRules.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { EligibilityRule, CreateEligibilityRuleRequest, UpdateEligibilityRuleRequest, PaginatedResponse } from '../types/api-types.js';

export function useEligibilityRules() {
  const toast = useToast();

  const eligibilityrules = ref<EligibilityRule[]>([]);
  const currentEligibilityRule = ref<EligibilityRule | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<EligibilityRule>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/eligibilityrules', { params: filters });
      eligibilityrules.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load eligibilityrules', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<EligibilityRule> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/eligibilityrules/${id}`);
      currentEligibilityRule.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load eligibilityrule', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateEligibilityRuleRequest): Promise<EligibilityRule> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/eligibilityrules', data);
      toast.add({ severity: 'success', summary: 'EligibilityRule created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create eligibilityrule', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateEligibilityRuleRequest): Promise<EligibilityRule> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/eligibilityrules/${id}`, data);
      toast.add({ severity: 'success', summary: 'EligibilityRule updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update eligibilityrule', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/eligibilityrules/${id}`);
      toast.add({ severity: 'success', summary: 'EligibilityRule deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete eligibilityrule', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };



  return {
    eligibilityrules,
    currentEligibilityRule,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,

  };
}
