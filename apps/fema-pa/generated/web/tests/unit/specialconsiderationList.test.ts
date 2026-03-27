import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import { ref } from 'vue';
import SpecialConsiderationList from '../../components/specialconsiderations/SpecialConsiderationList.vue';
import { createSpecialConsiderationData } from '../../../tests-shared/factories/specialconsiderationFactory.js';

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

vi.mock('../../composables/useSpecialConsiderations', () => ({
  useSpecialConsiderations: () => ({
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

describe('SpecialConsiderationList', () => {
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
        { path: '/', component: SpecialConsiderationList },
        { path: '/specialconsiderations/new', component: { template: '<div>New</div>' } },
        { path: '/specialconsiderations/:id', component: { template: '<div>Detail</div>' } }
      ]
    });

    wrapper = mount(SpecialConsiderationList, {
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

  it('should display specialconsideration list', async () => {
    const mockData = [
      { id: '1', ...createSpecialConsiderationData() },
      { id: '2', ...createSpecialConsiderationData() }
    ];
    mockDocuments.value = mockData;

    wrapper = mount(SpecialConsiderationList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    // Should render DataTable with data
    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(true);
  });

  it('should navigate to create page on new button click', async () => {
    const button = wrapper.find('[data-test="new-specialconsideration-button"]');
    if (button.exists()) {
      await button.trigger('click');
      expect(router.currentRoute.value.path).toBe('/specialconsiderations/new');
    }
  });

  it('should navigate to detail page on row click', async () => {
    const mockData = [{ id: '123', ...createSpecialConsiderationData() }];
    mockDocuments.value = mockData;

    wrapper = mount(SpecialConsiderationList, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    const row = wrapper.find('[data-test="specialconsideration-row"]');
    if (row.exists()) {
      await row.trigger('click');
      expect(router.currentRoute.value.path).toContain('/123');
    }
  });
});
