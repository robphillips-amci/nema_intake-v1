import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useManifests } from '../useManifests'

describe('useManifests', () => {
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

  it('should fetch manifests successfully', async () => {
    const mockData = {
      data: [
        {
          id: '1',
          entity: {
            name: 'Incident',
            namespace: 'emergency-mgmt',
            description: 'Emergency incident',
            fields: [],
            capabilities: ['audit']
          },
          created_at: '2026-02-10T10:00:00Z',
          updated_at: '2026-02-10T10:00:00Z',
          created_by: 'admin'
        }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { manifests, loading, error, fetchManifests } = useManifests()

    expect(loading.value).toBe(false)
    await fetchManifests()

    expect(loading.value).toBe(false)
    expect(error.value).toBe(null)
    expect(manifests.value).toHaveLength(1)
    expect(manifests.value[0].entity.name).toBe('Incident')
  })

  it('should handle fetch errors', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    } as Response)

    const { manifests, loading, error, fetchManifests } = useManifests()

    await fetchManifests()

    expect(loading.value).toBe(false)
    expect(error.value).toContain('HTTP 500')
    expect(manifests.value).toHaveLength(0)
  })

  it('should filter manifests by namespace', async () => {
    const mockData = {
      data: [
        {
          id: '1',
          entity: { name: 'Incident', namespace: 'emergency-mgmt', fields: [], capabilities: [] },
          created_at: '2026-02-10T10:00:00Z',
          updated_at: '2026-02-10T10:00:00Z',
          created_by: 'admin'
        },
        {
          id: '2',
          entity: { name: 'Asset', namespace: 'asset-mgmt', fields: [], capabilities: [] },
          created_at: '2026-02-10T10:00:00Z',
          updated_at: '2026-02-10T10:00:00Z',
          created_by: 'admin'
        }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { manifests, filteredManifests, selectedNamespace, fetchManifests } = useManifests()

    await fetchManifests()

    expect(manifests.value).toHaveLength(2)
    expect(filteredManifests.value).toHaveLength(2)

    selectedNamespace.value = 'emergency-mgmt'
    expect(filteredManifests.value).toHaveLength(1)
    expect(filteredManifests.value[0].entity.name).toBe('Incident')
  })
})
