// Generated: composables/useTeams.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { Team, CreateTeamRequest, UpdateTeamRequest, PaginatedResponse } from '../types/api-types.js';

export function useTeams() {
  const toast = useToast();

  const teams = ref<Team[]>([]);
  const currentTeam = ref<Team | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<Team>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/teams', { params: filters });
      teams.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load teams', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<Team> => {
    loading.value = true;
    try {
      const response = await apiClient.get(`/api/teams/${id}`);
      currentTeam.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load team', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: CreateTeamRequest): Promise<Team> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/teams', data);
      toast.add({ severity: 'success', summary: 'Team created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create team', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: UpdateTeamRequest): Promise<Team> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(`/api/teams/${id}`, data);
      toast.add({ severity: 'success', summary: 'Team updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update team', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(`/api/teams/${id}`);
      toast.add({ severity: 'success', summary: 'Team deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete team', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(`/api/teams/${id}/assign`, {
        assigned_to: assignedTo,
        notes,
      });
      toast.add({ severity: 'success', summary: 'Assigned successfully', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Assignment failed', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAssignmentHistory = async (id: string) => {
    const response = await apiClient.get(`/api/teams/${id}/assignment-history`);
    return response.data;
  };

  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(`/api/teams/${id}/audit`);
    return response.data;
  };

  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        `/api/teams/${id}/transitions/${transitionName}`,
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
    teams,
    currentTeam,
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    assign,
    getAssignmentHistory,
    getAuditTrail,
    transition,
  };
}
