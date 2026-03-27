/**
 * Demo Data API composable
 *
 * Provides methods for generating and clearing demo data.
 */
import { ref } from 'vue';
import { apiClient } from '../../../generated/web/composables/useApiClient.js';
import { useToast } from 'primevue/usetoast';

export interface GenerationResult {
  success: boolean;
  households_created: number;
  people_created: number;
  household_ids: string[];
  message: string;
}

export interface ClearResult {
  success: boolean;
  households_deleted: number;
  people_deleted: number;
  message: string;
}

export interface DemoStatus {
  demo_households: number;
  demo_people: number;
  total_households: number;
  demo_percentage: number;
}

export function useDemoData() {
  const toast = useToast();
  const loading = ref(false);
  const error = ref<Error | null>(null);

  /**
   * Generate demo households with realistic test data
   */
  const generateDemoData = async (count: number = 5): Promise<GenerationResult> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.post('/api/demo/generate', { count });
      toast.add({
        severity: 'success',
        summary: 'Demo data generated',
        detail: response.data.message,
        life: 5000,
      });
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({
        severity: 'error',
        summary: 'Failed to generate demo data',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Clear all demo-generated data
   */
  const clearDemoData = async (): Promise<ClearResult> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.delete('/api/demo/clear');
      toast.add({
        severity: 'success',
        summary: 'Demo data cleared',
        detail: response.data.message,
        life: 5000,
      });
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({
        severity: 'error',
        summary: 'Failed to clear demo data',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Get current demo data status
   */
  const getDemoStatus = async (): Promise<DemoStatus> => {
    loading.value = true;
    try {
      const response = await apiClient.get('/api/demo/status');
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({
        severity: 'error',
        summary: 'Failed to get demo status',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    error,
    generateDemoData,
    clearDemoData,
    getDemoStatus,
  };
}
