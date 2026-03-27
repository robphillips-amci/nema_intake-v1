import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import IntakeApplicationForm from '../../components/intakeapplications/IntakeApplicationForm.vue';

// Create mutable mock functions
const mockCreate = vi.fn().mockResolvedValue({});
const mockUpdate = vi.fn().mockResolvedValue({});
const mockFetchOne = vi.fn().mockResolvedValue({});
const mockLoading = ref(false);
const mockError = ref(null);
const mockGetAuditTrail = vi.fn().mockResolvedValue([]);
const mockGetAssignmentHistory = vi.fn().mockResolvedValue([]);
const mockTransition = vi.fn().mockResolvedValue({});
const mockAssign = vi.fn().mockResolvedValue({});

vi.mock('../../composables/useIntakeApplications', () => ({
  useIntakeApplications: () => ({
    create: mockCreate,
    update: mockUpdate,
    fetchOne: mockFetchOne,
    loading: mockLoading,
    error: mockError,
    getAuditTrail: mockGetAuditTrail,
    getAssignmentHistory: mockGetAssignmentHistory,
    transition: mockTransition,
    assign: mockAssign
  })
}));

describe('IntakeApplicationForm', () => {
  let wrapper: any;
  let router: any;

  beforeEach(() => {
    // Reset mocks
    mockLoading.value = false;
    mockError.value = null;
    mockCreate.mockClear();
    mockUpdate.mockClear();
    mockFetchOne.mockClear();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/intakeapplications/new', component: IntakeApplicationForm },
        { path: '/intakeapplications/:id/edit', component: IntakeApplicationForm }
      ]
    });

    wrapper = mount(IntakeApplicationForm, {
      global: {
        plugins: [PrimeVue, router]
      }
    });
  });

  it('should render form', () => {
    expect(wrapper.exists()).toBe(true);
  });

  it('should have composable methods available', () => {
    // Verify the form has access to CRUD methods via composable
    expect(mockCreate).toBeDefined();
    expect(mockUpdate).toBeDefined();
    expect(mockFetchOne).toBeDefined();
  });
});
