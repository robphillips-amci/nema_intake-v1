import { ref, computed } from 'vue'
import type { Manifest } from '../types'

function getAuthHeaders() {
  return {
    'x-tenant-id': 'governance',
    'x-user-id': localStorage.getItem('user_id') || 'admin',
    'x-user-email': localStorage.getItem('user_email') || 'admin@cohesive.local',
    'x-user-name': localStorage.getItem('user_name') || 'Platform Admin',
    'x-user-roles': 'platform_admin'
  }
}

export function useManifests() {
  const manifests = ref<Manifest[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedNamespace = ref<string>('all')

  const filteredManifests = computed(() => {
    if (selectedNamespace.value === 'all') {
      return manifests.value
    }
    return manifests.value.filter(
      m => m.entity.namespace === selectedNamespace.value
    )
  })

  const namespaces = computed(() => {
    const unique = [...new Set(manifests.value.map(m => m.entity.namespace))]
    return unique.sort()
  })

  async function fetchManifests(namespace?: string) {
    loading.value = true
    error.value = null
    try {
      const url = namespace
        ? `/api/manifests?namespace=${namespace}`
        : '/api/manifests'
      const response = await fetch(url, {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      manifests.value = data.manifests || []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load manifests'
      console.error('Fetch manifests error:', e)
    } finally {
      loading.value = false
    }
  }

  return {
    manifests,
    filteredManifests,
    namespaces,
    loading,
    error,
    selectedNamespace,
    fetchManifests
  }
}
