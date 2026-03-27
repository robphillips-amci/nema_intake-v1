import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import PrimeVue from 'primevue/config'
import ManifestsView from '../ManifestsView.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

vi.mock('../../composables/useManifests', () => ({
  useManifests: () => ({
    manifests: ref([
      {
        id: '1',
        entity: {
          name: 'Incident',
          namespace: 'emergency-mgmt',
          fields: [{ name: 'title', type: 'string', required: true }],
          capabilities: ['audit', 'assignment']
        },
        updated_at: '2026-02-10T10:00:00Z'
      }
    ]),
    filteredManifests: ref([
      {
        id: '1',
        entity: {
          name: 'Incident',
          namespace: 'emergency-mgmt',
          fields: [{ name: 'title', type: 'string', required: true }],
          capabilities: ['audit', 'assignment']
        },
        updated_at: '2026-02-10T10:00:00Z'
      }
    ]),
    namespaces: ref(['emergency-mgmt']),
    loading: ref(false),
    error: ref(null),
    selectedNamespace: ref('all'),
    fetchManifests: vi.fn()
  })
}))

describe('ManifestsView', () => {
  it('should render DataTable with manifests', () => {
    const wrapper = mount(ManifestsView, {
      global: {
        plugins: [PrimeVue],
        components: { DataTable, Column }
      }
    })

    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('emergency-mgmt')
  })
})
