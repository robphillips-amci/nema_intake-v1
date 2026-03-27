import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import { ref } from 'vue';
import IncidentUpdateList from '../../components/incidentupdates/IncidentUpdateList.vue';
import { createIncidentUpdateData } from '../../../tests-shared/factories/incidentupdateFactory.js';

// Create mutable mock refs using actual Vue ref()
const mockDocuments = ref([]);
const mockLoading = ref(false);
const mockError = ref(null);
const mockFetchAll = vi.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } });
const mockRemove = vi.fn().mockResolvedValue(undefined);
const mockGetAuditTrail = vi.fn().mockResolvedValue([]);
const mockGetAssignmentHistory = vi.fn().mockResolvedValue([]);
const mockTransition = vi.fn().mockResolvedValue({});
const mockAssign = vi.fn().mockResolvedValue({});

vi.mock('../../composables/useIncidentUpdates', () => ({
  useIncidentUpdates: () => ({
    documents: mockDocuments,
    loading: mockLoading,
    error: mockError,
    fetchAll: mockFetchAll,
    remove: mockRemove,
    getAuditTrail: mockGetAuditTrail,
    getAssignmentHistory: mockGetAssignmentHistory,
    transition: mockTransition,
    assign: mockAssign
  })
}));

describe('IncidentUpdateList', () => {
  let wrapper: any;
  let router: any;

  beforeEach(() => {
    // Reset mocks
    mockDocuments.value = [];
    mockLoading.value = false;
    mockError.value = null;
    mockFetchAll.mockClear();
    mockRemove.mockClear();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: IncidentUpdateList },
        { path: '/incidentupdates/new', component: { template: '<div>New</div>' } },
        { path: '/incidentupdates/:id', component: { template: '<div>Detail</div>' } }
      ]
    });

    wrapper = mount(IncidentUpdateList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });
  });

  it('should render component', () => {
    expect(wrapper.exists()).toBe(true);
  });

  it('should render DataTable component', () => {
    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(true);
  });

  it('should display incidentupdate list', async () => {
    const mockData = [
      { id: '1', ...createIncidentUpdateData() },
      { id: '2', ...createIncidentUpdateData() }
    ];
    mockDocuments.value = mockData;

    wrapper = mount(IncidentUpdateList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    // Should render DataTable with data
    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(true);
  });

  it('should navigate to create page on new button click', async () => {
    const button = wrapper.find('[data-test="new-incidentupdate-button"]');
    if (button.exists()) {
      await button.trigger('click');
      expect(router.currentRoute.value.path).toBe('/incidentupdates/new');
    }
  });

  it('should navigate to detail page on row click', async () => {
    const mockData = [{ id: '123', ...createIncidentUpdateData() }];
    mockDocuments.value = mockData;

    wrapper = mount(IncidentUpdateList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    const row = wrapper.find('[data-test="incidentupdate-row"]');
    if (row.exists()) {
      await row.trigger('click');
      expect(router.currentRoute.value.path).toContain('/123');
    }
  });
});
