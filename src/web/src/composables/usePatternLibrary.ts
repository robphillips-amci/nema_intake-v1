import { ref, computed } from 'vue'
import type { Pattern } from '../types'

function getAuthHeaders() {
  return {
    'x-tenant-id': 'governance',
    'x-user-id': localStorage.getItem('user_id') || 'admin'
  }
}

export function usePatternLibrary() {
  const patterns = ref<Pattern[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const searchQuery = ref('')

  const capabilities = computed(() =>
    patterns.value.filter(p => p.type === 'capability')
  )

  const fieldTypes = computed(() =>
    patterns.value.filter(p => p.type === 'field_type')
  )

  const constraints = computed(() =>
    patterns.value.filter(p => p.type === 'constraint')
  )

  const filteredPatterns = computed(() => {
    if (!searchQuery.value) return patterns.value

    const query = searchQuery.value.toLowerCase()
    return patterns.value.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    )
  })

  async function fetchPatterns() {
    loading.value = true
    error.value = null
    try {
      const response = await fetch('/api/patterns', {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch patterns')
      }

      const data = await response.json()
      patterns.value = data.patterns || []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load patterns'
      console.error('Fetch patterns error:', e)
    } finally {
      loading.value = false
    }
  }

  function getPatternByName(name: string): Pattern | undefined {
    return patterns.value.find(p => p.name === name)
  }

  return {
    patterns,
    capabilities,
    fieldTypes,
    constraints,
    filteredPatterns,
    loading,
    error,
    searchQuery,
    fetchPatterns,
    getPatternByName
  }
}
