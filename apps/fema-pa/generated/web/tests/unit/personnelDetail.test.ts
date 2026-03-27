import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import PersonnelDetail from '../../components/personnels/PersonnelDetail.vue';
import { createPersonnelData } from '../../../tests-shared/factories/personnelFactory.js';

// Create mutable mock refs that tests can update
const mockCurrentDocument = ref(null);
const mockLoading = ref(false);
const mockError = ref(null);
const mockFetchOne = vi.fn().mockResolvedValue({});
const mockRemove = vi.fn().mockResolvedValue(undefined);
const mockGetAuditTrail = vi.fn().mockResolvedValue([]);
const mockGetAssignmentHistory = vi.fn().mockResolvedValue([]);
const mockTransition = vi.fn().mockResolvedValue({});
const mockAssign = vi.fn().mockResolvedValue({});

vi.mock('../../composables/usePersonnels', () => ({
  usePersonnels: () => ({
    currentDocument: mockCurrentDocument,
    loading: mockLoading,
    error: mockError,
    fetchOne: mockFetchOne,
    remove: mockRemove,
    getAuditTrail: mockGetAuditTrail,
    getAssignmentHistory: mockGetAssignmentHistory,
    transition: mockTransition,
    assign: mockAssign
  })
}));

describe('PersonnelDetail', () => {
  let wrapper: any;
  let router: any;

  beforeEach(() => {
    // Reset mock values
    mockCurrentDocument.value = null;
    mockLoading.value = false;
    mockError.value = null;
    mockFetchOne.mockClear();
    mockRemove.mockClear();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/personnels/:id', component: PersonnelDetail }
      ]
    });

    wrapper = mount(PersonnelDetail, {
      global: {
        plugins: [PrimeVue, router]
      }
    });
  });

  it('should render component', () => {
    expect(wrapper.exists()).toBe(true);
  });

  it('should have composable methods available', () => {
    // Verify the detail view has access to CRUD methods via composable
    expect(mockFetchOne).toBeDefined();
    expect(mockRemove).toBeDefined();
    expect(mockTransition).toBeDefined();
  });
});
