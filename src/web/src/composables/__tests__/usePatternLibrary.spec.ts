import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { usePatternLibrary } from '../usePatternLibrary'

describe('usePatternLibrary', () => {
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

  it('should fetch patterns successfully', async () => {
    const mockData = {
      data: [
        {
          name: 'audit',
          type: 'capability',
          category: 'Tracking',
          description: 'Track all changes',
          usage_count: 5
        }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { patterns, loading, error, fetchPatterns } = usePatternLibrary()

    await fetchPatterns()

    expect(loading.value).toBe(false)
    expect(error.value).toBe(null)
    expect(patterns.value).toHaveLength(1)
    expect(patterns.value[0].name).toBe('audit')
  })

  it('should filter patterns by type', async () => {
    const mockData = {
      data: [
        { name: 'audit', type: 'capability', category: 'Tracking', description: 'Track changes' },
        { name: 'string', type: 'field_type', category: 'Text', description: 'Text field' },
        { name: 'required', type: 'constraint', category: 'Validation', description: 'Required field' }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { patterns, capabilities, fieldTypes, constraints, fetchPatterns } = usePatternLibrary()

    await fetchPatterns()

    expect(patterns.value).toHaveLength(3)
    expect(capabilities.value).toHaveLength(1)
    expect(capabilities.value[0].name).toBe('audit')
    expect(fieldTypes.value).toHaveLength(1)
    expect(fieldTypes.value[0].name).toBe('string')
    expect(constraints.value).toHaveLength(1)
    expect(constraints.value[0].name).toBe('required')
  })

  it('should filter patterns by search query', async () => {
    const mockData = {
      data: [
        { name: 'audit', type: 'capability', category: 'Tracking', description: 'Track all changes' },
        { name: 'assignment', type: 'capability', category: 'Workflow', description: 'Assign to users' }
      ]
    }

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    } as Response)

    const { patterns, filteredPatterns, searchQuery, fetchPatterns } = usePatternLibrary()

    await fetchPatterns()

    expect(filteredPatterns.value).toHaveLength(2)

    searchQuery.value = 'audit'
    expect(filteredPatterns.value).toHaveLength(1)
    expect(filteredPatterns.value[0].name).toBe('audit')
  })
})
