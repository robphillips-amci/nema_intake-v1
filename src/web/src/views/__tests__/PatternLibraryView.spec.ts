import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import PatternLibraryView from '../PatternLibraryView.vue'

vi.mock('../../composables/usePatternLibrary', () => ({
  usePatternLibrary: () => ({
    patterns: ref([
      {
        name: 'audit',
        type: 'capability',
        category: 'Tracking',
        description: 'Track all changes'
      }
    ]),
    capabilities: ref([
      {
        name: 'audit',
        type: 'capability',
        category: 'Tracking',
        description: 'Track all changes'
      }
    ]),
    loading: ref(false),
    error: ref(null),
    searchQuery: ref(''),
    fetchPatterns: vi.fn()
  })
}))

describe('PatternLibraryView', () => {
  it('should render pattern list', () => {
    const wrapper = mount(PatternLibraryView)

    expect(wrapper.text()).toContain('audit')
    expect(wrapper.text()).toContain('Select a pattern to view details')
  })
})
