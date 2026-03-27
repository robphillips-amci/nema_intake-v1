import { ref, computed } from 'vue'
import type { Pipeline } from '../types'

function getAuthHeaders() {
  return {
    'x-tenant-id': 'governance',
    'x-user-id': localStorage.getItem('user_id') || 'admin'
  }
}

export function usePipeline() {
  const pipelines = ref<Pipeline[]>([])
  const pendingReviews = ref<Pipeline[]>([])
  const currentPipeline = ref<Pipeline | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const pendingCount = computed(() => pendingReviews.value.length)

  async function fetchPipelines(stage?: string) {
    loading.value = true
    error.value = null
    try {
      const url = stage
        ? `/api/pipeline?stage=${stage}`
        : '/api/pipeline'
      const response = await fetch(url, {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch pipelines')
      }

      const data = await response.json()

      if (stage === 'review') {
        pendingReviews.value = data.data || []
      } else {
        pipelines.value = data.data || []
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load pipelines'
      console.error('Fetch pipelines error:', e)
    } finally {
      loading.value = false
    }
  }

  async function fetchPendingReviews() {
    return fetchPipelines('review')
  }

  return {
    pipelines,
    pendingReviews,
    pendingCount,
    currentPipeline,
    loading,
    error,
    fetchPipelines,
    fetchPendingReviews
  }
}
