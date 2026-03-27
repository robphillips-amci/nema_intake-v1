/**
 * Eligibility API composable
 *
 * Provides methods for checking eligibility and calculating FPL.
 */
import { ref } from 'vue';
import { apiClient } from '../../../generated/web/composables/useApiClient.js';
import { useToast } from 'primevue/usetoast';

export interface RuleDetail {
  rule_code: string;
  rule_name: string;
  passed: boolean;
  actual_value: string | number | boolean | null;
  required_value: string | number | boolean | null;
  message: string;
}

export interface ProgramDetermination {
  program_code: string;
  program_name: string;
  category: string;
  determination_method: string;
  categorical_basis?: string;
  reasons: string[];
  rule_details?: RuleDetail[];
  income_as_fpl_percent?: number;
}

export interface PersonEligibilityResult {
  person_id: string;
  person_name: string;
  age: number;
  eligible: ProgramDetermination[];
  conditionally_eligible: ProgramDetermination[];
  not_eligible: ProgramDetermination[];
  summary: {
    total_programs: number;
    eligible_count: number;
    conditional_count: number;
    not_eligible_count: number;
  };
}

export interface EligibilityResponse {
  household: {
    id: string;
    household_number: string;
    county: string;
    household_size: number;
    total_annual_income: number;
    income_as_fpl_percent: number;
    receives_snap: boolean;
    receives_tanf: boolean;
    receives_ssi: boolean;
    homeless: boolean;
  };
  household_programs: {
    eligible: ProgramDetermination[];
    conditionally_eligible: ProgramDetermination[];
    not_eligible: ProgramDetermination[];
  };
  person_results: PersonEligibilityResult[];
  summary: {
    household_eligible_programs: number;
    household_conditional_programs: number;
    household_not_eligible_programs: number;
    persons_evaluated: number;
  };
  fpl_guidelines: Record<number, number>;
  evaluated_at: string;
}

export interface FplCalculation {
  income: number;
  household_size: number;
  fpl_guideline: number;
  fpl_percent: number;
  thresholds: {
    '100%': number;
    '125%': number;
    '130%': number;
    '150%': number;
    '185%': number;
    '200%': number;
  };
}

export interface FplGuidelines {
  year: number;
  guidelines: Record<number, { annual: number; monthly: number }>;
  note: string;
}

export function useEligibility() {
  const toast = useToast();
  const loading = ref(false);
  const error = ref<Error | null>(null);
  const result = ref<EligibilityResponse | null>(null);

  /**
   * Check eligibility for a household and its members
   */
  const checkEligibility = async (
    householdId: string,
    personIds?: string[],
    saveDeterminations = false
  ): Promise<EligibilityResponse> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.post('/api/eligibility/check', {
        household_id: householdId,
        person_ids: personIds,
        save_determinations: saveDeterminations,
      });
      result.value = response.data;
      toast.add({
        severity: 'success',
        summary: 'Eligibility check complete',
        life: 3000,
      });
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({
        severity: 'error',
        summary: 'Failed to check eligibility',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Preview eligibility without saving
   */
  const previewEligibility = async (
    householdId: string,
    personIds?: string[]
  ): Promise<EligibilityResponse> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.post('/api/eligibility/preview', {
        household_id: householdId,
        person_ids: personIds,
      });
      result.value = response.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({
        severity: 'error',
        summary: 'Failed to preview eligibility',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Calculate FPL percentage for income and household size
   */
  const calculateFpl = async (
    income: number,
    householdSize: number
  ): Promise<FplCalculation> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/eligibility/calculate-fpl', {
        income,
        household_size: householdSize,
      });
      return response.data;
    } catch (err) {
      toast.add({
        severity: 'error',
        summary: 'Failed to calculate FPL',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Get FPL guidelines
   */
  const getFplGuidelines = async (): Promise<FplGuidelines> => {
    loading.value = true;
    try {
      const response = await apiClient.get('/api/eligibility/fpl');
      return response.data;
    } catch (err) {
      toast.add({
        severity: 'error',
        summary: 'Failed to load FPL guidelines',
        life: 5000,
      });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Clear current results
   */
  const clearResults = () => {
    result.value = null;
    error.value = null;
  };

  return {
    loading,
    error,
    result,
    checkEligibility,
    previewEligibility,
    calculateFpl,
    getFplGuidelines,
    clearResults,
  };
}
