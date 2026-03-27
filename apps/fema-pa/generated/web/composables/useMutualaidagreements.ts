// Generated: composables/useMutualAidAgreements.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { MutualAidAgreement, CreateMutualAidAgreementRequest, UpdateMutualAidAgreementRequest, PaginatedResponse } from '../types/api-types.js';

export function useMutualAidAgreements() {
  const toast = useToast();

  const mutualaidagreements = ref<MutualAidAgreement[]>([]);
  const currentMutualAidAgreement = ref<MutualAidAgreement | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<MutualAidAgreement>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/mutualaidagreements', { params: filters });
      mutualaidagreements.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load mutualaidagreements', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<MutualAidAgreement> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/mutualaidagreements/${id}`);
      currentMutualAidAgreement.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load mutualaidagreement', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateMutualAidAgreementRequest): Promise<MutualAidAgreement> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/mutualaidagreements', data);
      toast.add({ severity: 'success', summary: 'MutualAidAgreement created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create mutualaidagreement', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateMutualAidAgreementRequest): Promise<MutualAidAgreement> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/mutualaidagreements/${id}`, data);
      toast.add({ severity: 'success', summary: 'MutualAidAgreement updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update mutualaidagreement', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/mutualaidagreements/${id}`);
      toast.add({ severity: 'success', summary: 'MutualAidAgreement deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete mutualaidagreement', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/mutualaidagreements/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/mutualaidagreements/${id}/transitions/${transitionName}`,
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
    mutualaidagreements,
    currentMutualAidAgreement,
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
