import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { usePipeline } from '../usePipeline'

describe('usePipeline', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
    // Mock localStorage
    global.localStorage = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn()
    } as any
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should fetch pipelines successfully', async () => {
    const mockData = {
      data: [
        {
          id: 'pipeline-1',
          stage: 'review',
          userRequest: 'Create incident entity',
          requestedBy: 'admin',
          startedAt: '2026-02-10T10:00:00Z'
        }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { pipelines, loading, error, fetchPipelines } = usePipeline()

    await fetchPipelines()

    expect(loading.value).toBe(false)
    expect(error.value).toBe(null)
    expect(pipelines.value).toHaveLength(1)
    expect(pipelines.value[0].stage).toBe('review')
  })

  it('should fetch pending reviews', async () => {
    const mockData = {
      data: [
        {
          id: 'pipeline-1',
          stage: 'review',
          userRequest: 'Create incident entity',
          requestedBy: 'admin',
          startedAt: '2026-02-10T10:00:00Z'
        },
        {
          id: 'pipeline-2',
          stage: 'review',
          userRequest: 'Create asset entity',
          requestedBy: 'admin',
          startedAt: '2026-02-10T11:00:00Z'
        }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { pendingReviews, pendingCount, fetchPendingReviews } = usePipeline()

    await fetchPendingReviews()

    expect(pendingReviews.value).toHaveLength(2)
    expect(pendingCount.value).toBe(2)
  })
})
