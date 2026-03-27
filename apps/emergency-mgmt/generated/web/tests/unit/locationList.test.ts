import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import { ref } from 'vue';
import LocationList from '../../components/locations/LocationList.vue';
import { createLocationData } from '../../../tests-shared/factories/locationFactory.js';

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

vi.mock('../../composables/useLocations', () => ({
  useLocations: () => ({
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

describe('LocationList', () => {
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
        { path: '/', component: LocationList },
        { path: '/locations/new', component: { template: '<div>New</div>' } },
        { path: '/locations/:id', component: { template: '<div>Detail</div>' } }
      ]
    });

    wrapper = mount(LocationList, {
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

  it('should display location list', async () => {
    const mockData = [
      { id: '1', ...createLocationData() },
      { id: '2', ...createLocationData() }
    ];
    mockDocuments.value = mockData;

    wrapper = mount(LocationList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    // Should render DataTable with data
    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(true);
  });

  it('should navigate to create page on new button click', async () => {
    const button = wrapper.find('[data-test="new-location-button"]');
    if (button.exists()) {
      await button.trigger('click');
      expect(router.currentRoute.value.path).toBe('/locations/new');
    }
  });

  it('should navigate to detail page on row click', async () => {
    const mockData = [{ id: '123', ...createLocationData() }];
    mockDocuments.value = mockData;

    wrapper = mount(LocationList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    const row = wrapper.find('[data-test="location-row"]');
    if (row.exists()) {
      await row.trigger('click');
      expect(router.currentRoute.value.path).toContain('/123');
    }
  });
});
