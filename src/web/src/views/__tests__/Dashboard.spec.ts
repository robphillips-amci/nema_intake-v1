import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import Dashboard from '../Dashboard.vue'

vi.mock('../../composables/useManifests', () => ({
  useManifests: () => ({
    manifests: ref([{ id: '1', entity: { name: 'Test', namespace: 'test', fields: [], capabilities: [] } }]),
    namespaces: ref(['test', 'prod']),
    loading: ref(false),
    error: ref(null),
    fetchManifests: vi.fn()
  })
}))

vi.mock('../../composables/usePatternLibrary', () => ({
  usePatternLibrary: () => ({
    patterns: ref([{ name: 'audit', type: 'capability' }]),
    loading: ref(false),
    error: ref(null),
    fetchPatterns: vi.fn()
  })
}))

vi.mock('../../composables/usePipeline', () => ({
  usePipeline: () => ({
    pendingCount: ref(3),
    loading: ref(false),
    error: ref(null),
    fetchPendingReviews: vi.fn()
  })
}))

describe('Dashboard', () => {
  it('should display stats cards with counts', () => {
    const wrapper = mount(Dashboard)

    expect(wrapper.text()).toContain('1') // manifests count
    expect(wrapper.text()).toContain('2') // namespaces count
    expect(wrapper.text()).toContain('1') // patterns count
  })
})
