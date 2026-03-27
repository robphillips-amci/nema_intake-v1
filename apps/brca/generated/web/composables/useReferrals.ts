// Generated: composables/useReferrals.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Referral, CreateReferralRequest, UpdateReferralRequest, PaginatedResponse } from '../types/api-types.js';

export function useReferrals() {
  const toast = useToast();

  const referrals = ref<Referral[]>([]);
  const currentReferral = ref<Referral | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Referral>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/referrals', { params: filters });
      referrals.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load referrals', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Referral> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/referrals/${id}`);
      currentReferral.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load referral', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateReferralRequest): Promise<Referral> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/referrals', data);
      toast.add({ severity: 'success', summary: 'Referral created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create referral', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateReferralRequest): Promise<Referral> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/referrals/${id}`, data);
      toast.add({ severity: 'success', summary: 'Referral updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update referral', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/referrals/${id}`);
      toast.add({ severity: 'success', summary: 'Referral deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete referral', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/referrals/${id}/transitions/${transitionName}`,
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
    referrals,
    currentReferral,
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
