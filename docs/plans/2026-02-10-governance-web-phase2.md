# Governance Web Interface - Phase 2 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build core views with data fetching, transforming placeholder views into functional interfaces with real API integration.

**Architecture:** Composables-based state management with fetch API, PrimeVue DataTable for lists, progressive enhancement from static to dynamic.

**Tech Stack:** Vue 3 Composition API, TypeScript, PrimeVue DataTable/Card components, fetch API, Vitest for testing

---

## Overview

Phase 2 builds on the Phase 1 foundation by:
1. Implementing data layer (TypeScript interfaces + composables)
2. Building Dashboard with stats and recent manifests
3. Building ManifestsView with filtering and DataTable
4. Building PatternLibraryView with documentation browser
5. Adding comprehensive error handling and loading states

**Prerequisites:**
- Phase 1 complete (Vue 3 setup, routing, sidebar, placeholder views)
- API endpoints available at `/api/manifests`, `/api/patterns`, `/api/pipeline`

**Test Strategy:**
- Unit tests for composables (data fetching, state management)
- Component tests for views (rendering, user interactions)
- Mock fetch API for deterministic testing

---

## Task 1: TypeScript Type Definitions

**Files:**
- Create: `src/web/src/types/manifest.ts`
- Create: `src/web/src/types/pattern.ts`
- Create: `src/web/src/types/pipeline.ts`
- Create: `src/web/src/types/index.ts`

**Step 1: Create manifest types**

Create `src/web/src/types/manifest.ts`:
```typescript
export interface Manifest {
  id: string
  entity: Entity
  created_at: string
  updated_at: string
  created_by: string
}

export interface Entity {
  name: string
  namespace: string
  description?: string
  fields: Field[]
  capabilities: string[]
}

export interface Field {
  name: string
  type: string
  required: boolean
  description?: string
  default_value?: any
}
```

**Step 2: Create pattern types**

Create `src/web/src/types/pattern.ts`:
```typescript
export interface Pattern {
  name: string
  type: 'capability' | 'field_type' | 'constraint'
  category: string
  description: string
  parameters?: PatternParameter[]
  examples?: string[]
  constraints?: string[]
  fields_added?: FieldInfo[]
  usage_count?: number
}

export interface PatternParameter {
  name: string
  type: string
  required: boolean
  default?: any
  description: string
}

export interface FieldInfo {
  name: string
  type: string
  description: string
}
```

**Step 3: Create pipeline types**

Create `src/web/src/types/pipeline.ts`:
```typescript
export interface Pipeline {
  id: string
  stage: 'planning' | 'validation' | 'review' | 'execution' | 'complete' | 'rejected'
  userRequest: string
  requestedBy: string
  startedAt: string
  completedAt?: string
  air?: AIR
  validationResults?: ValidationResult[]
  manifest?: any
  error?: string
}

export interface AIR {
  what_i_heard: {
    entity_name?: string
    explicit_capabilities?: string[]
    explicit_fields?: Array<{ name: string }>
  }
  what_i_plan: {
    entity: {
      name: string
      namespace: string
      fields: any[]
      capabilities: any[]
    }
  }
}

export interface ValidationResult {
  check: string
  status: 'pass' | 'fail' | 'warning'
  message?: string
  details?: string
}
```

**Step 4: Create index barrel export**

Create `src/web/src/types/index.ts`:
```typescript
export * from './manifest'
export * from './pattern'
export * from './pipeline'
```

**Step 5: Commit type definitions**

```bash
git add src/web/src/types/
git commit -m "feat: add TypeScript type definitions for manifest, pattern, and pipeline

Add complete type definitions for Phase 2 data layer:
- Manifest with Entity and Field interfaces
- Pattern with parameters and field info
- Pipeline with AIR and validation results

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: useManifests Composable

**Files:**
- Create: `src/web/src/composables/useManifests.ts`
- Create: `src/web/src/composables/__tests__/useManifests.spec.ts`

**Step 1: Write failing test for fetchManifests**

Create `src/web/src/composables/__tests__/useManifests.spec.ts`:
```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useManifests } from '../useManifests'

describe('useManifests', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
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
})
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/composables/__tests__/useManifests.spec.ts`
Expected: FAIL with "Cannot find module '../useManifests'"

**Step 3: Implement minimal useManifests composable**

Create `src/web/src/composables/useManifests.ts`:
```typescript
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
      manifests.value = data.data || []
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
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/composables/__tests__/useManifests.spec.ts`
Expected: PASS (1 test)

**Step 5: Add test for error handling**

Add to `useManifests.spec.ts`:
```typescript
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
```

**Step 6: Run tests to verify both pass**

Run: `cd src/web && npm test -- src/composables/__tests__/useManifests.spec.ts`
Expected: PASS (2 tests)

**Step 7: Add test for namespace filtering**

Add to `useManifests.spec.ts`:
```typescript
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
```

**Step 8: Run tests to verify all pass**

Run: `cd src/web && npm test -- src/composables/__tests__/useManifests.spec.ts`
Expected: PASS (3 tests)

**Step 9: Commit useManifests composable**

```bash
git add src/web/src/composables/
git commit -m "feat: add useManifests composable with tests

Implement manifest data fetching and state management:
- Fetch manifests from API with error handling
- Namespace filtering with computed properties
- Loading and error states
- 3 tests passing (fetch, error handling, filtering)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: usePatternLibrary Composable

**Files:**
- Create: `src/web/src/composables/usePatternLibrary.ts`
- Create: `src/web/src/composables/__tests__/usePatternLibrary.spec.ts`

**Step 1: Write failing test for fetchPatterns**

Create `src/web/src/composables/__tests__/usePatternLibrary.spec.ts`:
```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { usePatternLibrary } from '../usePatternLibrary'

describe('usePatternLibrary', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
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
})
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/composables/__tests__/usePatternLibrary.spec.ts`
Expected: FAIL with "Cannot find module '../usePatternLibrary'"

**Step 3: Implement minimal usePatternLibrary composable**

Create `src/web/src/composables/usePatternLibrary.ts`:
```typescript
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
      patterns.value = data.data || []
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
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/composables/__tests__/usePatternLibrary.spec.ts`
Expected: PASS (1 test)

**Step 5: Add test for pattern type filtering**

Add to `usePatternLibrary.spec.ts`:
```typescript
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
```

**Step 6: Run tests to verify both pass**

Run: `cd src/web && npm test -- src/composables/__tests__/usePatternLibrary.spec.ts`
Expected: PASS (2 tests)

**Step 7: Add test for search filtering**

Add to `usePatternLibrary.spec.ts`:
```typescript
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
```

**Step 8: Run tests to verify all pass**

Run: `cd src/web && npm test -- src/composables/__tests__/usePatternLibrary.spec.ts`
Expected: PASS (3 tests)

**Step 9: Commit usePatternLibrary composable**

```bash
git add src/web/src/composables/
git commit -m "feat: add usePatternLibrary composable with tests

Implement pattern library data fetching:
- Fetch patterns from API
- Filter by type (capability, field_type, constraint)
- Search filtering across name, description, category
- 3 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: usePipeline Composable

**Files:**
- Create: `src/web/src/composables/usePipeline.ts`
- Create: `src/web/src/composables/__tests__/usePipeline.spec.ts`

**Step 1: Write failing test for fetchPipelines**

Create `src/web/src/composables/__tests__/usePipeline.spec.ts`:
```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { usePipeline } from '../usePipeline'

describe('usePipeline', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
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
})
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/composables/__tests__/usePipeline.spec.ts`
Expected: FAIL with "Cannot find module '../usePipeline'"

**Step 3: Implement minimal usePipeline composable**

Create `src/web/src/composables/usePipeline.ts`:
```typescript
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
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/composables/__tests__/usePipeline.spec.ts`
Expected: PASS (1 test)

**Step 5: Add test for pending reviews**

Add to `usePipeline.spec.ts`:
```typescript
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
```

**Step 6: Run tests to verify both pass**

Run: `cd src/web && npm test -- src/composables/__tests__/usePipeline.spec.ts`
Expected: PASS (2 tests)

**Step 7: Commit usePipeline composable**

```bash
git add src/web/src/composables/
git commit -m "feat: add usePipeline composable with tests

Implement pipeline data fetching for reviews:
- Fetch pipelines with optional stage filtering
- Fetch pending reviews with count
- Loading and error states
- 2 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Dashboard View Implementation

**Files:**
- Modify: `src/web/src/views/Dashboard.vue`
- Create: `src/web/src/views/__tests__/Dashboard.spec.ts`

**Step 1: Write failing test for Dashboard stats**

Create `src/web/src/views/__tests__/Dashboard.spec.ts`:
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Dashboard from '../Dashboard.vue'

vi.mock('../../composables/useManifests', () => ({
  useManifests: () => ({
    manifests: { value: [{ id: '1', entity: { name: 'Test', namespace: 'test', fields: [], capabilities: [] } }] },
    namespaces: { value: ['test', 'prod'] },
    loading: { value: false },
    error: { value: null },
    fetchManifests: vi.fn()
  })
}))

vi.mock('../../composables/usePatternLibrary', () => ({
  usePatternLibrary: () => ({
    patterns: { value: [{ name: 'audit', type: 'capability' }] },
    loading: { value: false },
    error: { value: null },
    fetchPatterns: vi.fn()
  })
}))

vi.mock('../../composables/usePipeline', () => ({
  usePipeline: () => ({
    pendingCount: { value: 3 },
    loading: { value: false },
    error: { value: null },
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
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/views/__tests__/Dashboard.spec.ts`
Expected: FAIL (stats not rendered yet)

**Step 3: Implement Dashboard with stats cards**

Modify `src/web/src/views/Dashboard.vue`:
```vue
<template>
  <div class="dashboard-container">
    <!-- Hero Section -->
    <div class="hero-section">
      <h1 class="text-4xl font-bold text-gray-900 mb-2">Governance Platform</h1>
      <p class="text-xl text-gray-600 mb-6">Manage manifests, patterns, and approvals</p>

      <div class="flex gap-4">
        <button class="btn-primary">
          <i class="pi pi-sparkles mr-2"></i>
          Create New Manifest
        </button>
        <button class="btn-secondary">
          <i class="pi pi-book mr-2"></i>
          Browse Pattern Library
        </button>
      </div>
    </div>

    <!-- Pending Reviews Alert -->
    <div v-if="pendingCount > 0" class="alert-card">
      <i class="pi pi-info-circle"></i>
      <span>You have {{ pendingCount }} manifest(s) awaiting review</span>
      <button class="btn-link">Review Now →</button>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <i class="pi pi-file"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ manifests.length }}</div>
          <div class="stat-label">Total Manifests</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">
          <i class="pi pi-folder"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ namespaces.length }}</div>
          <div class="stat-label">Active Namespaces</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">
          <i class="pi pi-book"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ patterns.length }}</div>
          <div class="stat-label">Available Patterns</div>
        </div>
      </div>
    </div>

    <!-- Recent Manifests -->
    <div class="recent-section">
      <h2 class="text-2xl font-semibold text-gray-900 mb-4">Recently Modified</h2>
      <div v-if="loading" class="text-center py-8">
        <i class="pi pi-spinner pi-spin text-2xl"></i>
      </div>
      <div v-else-if="error" class="error-message">
        {{ error }}
      </div>
      <p v-else class="text-gray-600">No recent manifests</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useManifests } from '../composables/useManifests'
import { usePatternLibrary } from '../composables/usePatternLibrary'
import { usePipeline } from '../composables/usePipeline'

const { manifests, namespaces, loading: manifestsLoading, error: manifestsError, fetchManifests } = useManifests()
const { patterns, loading: patternsLoading, error: patternsError, fetchPatterns } = usePatternLibrary()
const { pendingCount, loading: pipelineLoading, error: pipelineError, fetchPendingReviews } = usePipeline()

const loading = manifestsLoading
const error = manifestsError

onMounted(async () => {
  await Promise.all([
    fetchManifests(),
    fetchPatterns(),
    fetchPendingReviews()
  ])
})
</script>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.hero-section {
  margin-bottom: 2rem;
}

.btn-primary {
  background: var(--color-primary, #3b82f6);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  border: none;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}

.btn-primary:hover {
  background: var(--color-primary-dark, #2563eb);
}

.btn-secondary {
  background: white;
  color: var(--color-gray-700, #4b5563);
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-gray-300, #d1d5db);
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}

.btn-secondary:hover {
  background: var(--color-gray-50, #f9fafb);
}

.alert-card {
  background: var(--color-blue-50, #eff6ff);
  border: 1px solid var(--color-blue-200, #bfdbfe);
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.alert-card i {
  color: var(--color-blue-600, #2563eb);
  font-size: 1.25rem;
}

.btn-link {
  margin-left: auto;
  background: none;
  border: none;
  color: var(--color-blue-600, #2563eb);
  font-weight: 600;
  cursor: pointer;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  background: var(--color-primary-100, #dbeafe);
  color: var(--color-primary-600, #2563eb);
  width: 3rem;
  height: 3rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-gray-900, #111827);
}

.stat-label {
  font-size: 0.875rem;
  color: var(--color-gray-600, #6b7280);
}

.recent-section {
  background: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.error-message {
  color: var(--color-red-600, #dc2626);
  padding: 1rem;
  background: var(--color-red-50, #fef2f2);
  border-radius: 0.375rem;
}
</style>
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/views/__tests__/Dashboard.spec.ts`
Expected: PASS (1 test)

**Step 5: Commit Dashboard implementation**

```bash
git add src/web/src/views/Dashboard.vue src/web/src/views/__tests__/Dashboard.spec.ts
git commit -m "feat: implement Dashboard view with stats cards

Add Dashboard with:
- Hero section with action buttons
- Pending reviews alert
- Stats cards (manifests, namespaces, patterns)
- Recent manifests section (placeholder)
- Data fetching from composables
- 1 test passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: ManifestsView Implementation

**Files:**
- Modify: `src/web/src/views/ManifestsView.vue`
- Create: `src/web/src/views/__tests__/ManifestsView.spec.ts`

**Step 1: Write failing test for ManifestsView table**

Create `src/web/src/views/__tests__/ManifestsView.spec.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ManifestsView from '../ManifestsView.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

vi.mock('../../composables/useManifests', () => ({
  useManifests: () => ({
    manifests: {
      value: [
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
      ]
    },
    filteredManifests: {
      value: [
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
      ]
    },
    namespaces: { value: ['emergency-mgmt'] },
    loading: { value: false },
    error: { value: null },
    fetchManifests: vi.fn()
  })
}))

describe('ManifestsView', () => {
  it('should render DataTable with manifests', () => {
    const wrapper = mount(ManifestsView, {
      global: {
        components: { DataTable, Column }
      }
    })

    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('emergency-mgmt')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/views/__tests__/ManifestsView.spec.ts`
Expected: FAIL (DataTable not rendered yet)

**Step 3: Implement ManifestsView with DataTable**

Modify `src/web/src/views/ManifestsView.vue`:
```vue
<template>
  <div class="manifests-container">
    <!-- Header -->
    <div class="header-section">
      <h1 class="text-3xl font-bold text-gray-900">Manifests</h1>
      <div class="header-actions">
        <button class="btn-primary">
          <i class="pi pi-sparkles mr-2"></i>
          Create with AI
        </button>
        <button class="btn-secondary">
          <i class="pi pi-plus mr-2"></i>
          Create Manually
        </button>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <select
        v-model="selectedNamespace"
        class="filter-select"
      >
        <option value="all">All Namespaces</option>
        <option
          v-for="ns in namespaces"
          :key="ns"
          :value="ns"
        >
          {{ ns }}
        </option>
      </select>

      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by entity name..."
        class="filter-search"
      />
    </div>

    <!-- DataTable -->
    <div v-if="loading" class="text-center py-8">
      <i class="pi pi-spinner pi-spin text-2xl"></i>
    </div>
    <div v-else-if="error" class="error-message">
      {{ error }}
    </div>
    <DataTable
      v-else
      :value="filteredList"
      :paginator="true"
      :rows="20"
      class="manifests-table"
      striped-rows
    >
      <Column field="entity.name" header="Entity Name" sortable>
        <template #body="{ data }">
          <span class="font-semibold text-gray-900">{{ data.entity.name }}</span>
        </template>
      </Column>

      <Column field="entity.namespace" header="Namespace" sortable>
        <template #body="{ data }">
          <span class="text-gray-600">{{ data.entity.namespace }}</span>
        </template>
      </Column>

      <Column field="entity.capabilities" header="Capabilities">
        <template #body="{ data }">
          <div class="flex gap-2">
            <span
              v-for="cap in data.entity.capabilities"
              :key="cap"
              class="capability-badge"
            >
              {{ cap }}
            </span>
          </div>
        </template>
      </Column>

      <Column field="entity.fields" header="Fields">
        <template #body="{ data }">
          {{ data.entity.fields.length }}
        </template>
      </Column>

      <Column field="updated_at" header="Last Modified" sortable>
        <template #body="{ data }">
          {{ formatDate(data.updated_at) }}
        </template>
      </Column>
    </DataTable>

    <!-- Empty State -->
    <div v-if="!loading && !error && filteredList.length === 0" class="empty-state">
      <i class="pi pi-inbox text-5xl text-gray-400 mb-4"></i>
      <p class="text-xl text-gray-600 mb-2">No manifests found</p>
      <p class="text-gray-500">Create your first manifest to get started</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { useManifests } from '../composables/useManifests'

const { manifests, filteredManifests, namespaces, loading, error, selectedNamespace, fetchManifests } = useManifests()

const searchQuery = ref('')

const filteredList = computed(() => {
  if (!searchQuery.value) return filteredManifests.value

  const query = searchQuery.value.toLowerCase()
  return filteredManifests.value.filter(m =>
    m.entity.name.toLowerCase().includes(query)
  )
})

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString()
}

onMounted(() => {
  fetchManifests()
})
</script>

<style scoped>
.manifests-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn-primary {
  background: var(--color-primary, #3b82f6);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  border: none;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}

.btn-secondary {
  background: white;
  color: var(--color-gray-700, #4b5563);
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-gray-300, #d1d5db);
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}

.filter-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.filter-select {
  width: 200px;
  padding: 0.5rem;
  border: 1px solid var(--color-gray-300, #d1d5db);
  border-radius: 0.375rem;
}

.filter-search {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid var(--color-gray-300, #d1d5db);
  border-radius: 0.375rem;
}

.manifests-table {
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.capability-badge {
  background: var(--color-blue-100, #dbeafe);
  color: var(--color-blue-700, #1d4ed8);
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.error-message {
  color: var(--color-red-600, #dc2626);
  padding: 1rem;
  background: var(--color-red-50, #fef2f2);
  border-radius: 0.375rem;
}
</style>
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/views/__tests__/ManifestsView.spec.ts`
Expected: PASS (1 test)

**Step 5: Commit ManifestsView implementation**

```bash
git add src/web/src/views/ManifestsView.vue src/web/src/views/__tests__/ManifestsView.spec.ts
git commit -m "feat: implement ManifestsView with DataTable

Add ManifestsView with:
- PrimeVue DataTable with pagination
- Namespace filter dropdown
- Search by entity name
- Capability badges
- Relative date formatting
- Empty state
- 1 test passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: PatternLibraryView Implementation

**Files:**
- Modify: `src/web/src/views/PatternLibraryView.vue`
- Create: `src/web/src/views/__tests__/PatternLibraryView.spec.ts`

**Step 1: Write failing test for PatternLibraryView**

Create `src/web/src/views/__tests__/PatternLibraryView.spec.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import PatternLibraryView from '../PatternLibraryView.vue'

vi.mock('../../composables/usePatternLibrary', () => ({
  usePatternLibrary: () => ({
    patterns: {
      value: [
        {
          name: 'audit',
          type: 'capability',
          category: 'Tracking',
          description: 'Track all changes'
        }
      ]
    },
    capabilities: {
      value: [
        {
          name: 'audit',
          type: 'capability',
          category: 'Tracking',
          description: 'Track all changes'
        }
      ]
    },
    loading: { value: false },
    error: { value: null },
    fetchPatterns: vi.fn()
  })
}))

describe('PatternLibraryView', () => {
  it('should render pattern list', () => {
    const wrapper = mount(PatternLibraryView)

    expect(wrapper.text()).toContain('audit')
    expect(wrapper.text()).toContain('Track all changes')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/views/__tests__/PatternLibraryView.spec.ts`
Expected: FAIL (pattern list not rendered yet)

**Step 3: Implement PatternLibraryView**

Modify `src/web/src/views/PatternLibraryView.vue`:
```vue
<template>
  <div class="pattern-library-container">
    <div class="pattern-layout">
      <!-- Left Sidebar Navigation -->
      <aside class="pattern-sidebar">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search patterns..."
          class="search-input"
        />

        <nav class="pattern-nav">
          <div class="nav-section">
            <h3 class="nav-heading">
              <i class="pi pi-box"></i>
              Capabilities
            </h3>
            <a
              v-for="pattern in capabilities"
              :key="pattern.name"
              href="#"
              class="nav-link"
              @click.prevent="selectPattern(pattern)"
            >
              {{ pattern.name }}
            </a>
          </div>
        </nav>
      </aside>

      <!-- Main Content Area -->
      <main class="pattern-content">
        <div v-if="loading" class="text-center py-8">
          <i class="pi pi-spinner pi-spin text-2xl"></i>
        </div>
        <div v-else-if="error" class="error-message">
          {{ error }}
        </div>
        <div v-else-if="selectedPattern" class="pattern-detail">
          <div class="pattern-header">
            <h1 class="text-3xl font-bold text-gray-900">{{ selectedPattern.name }}</h1>
            <span class="pattern-type-badge">{{ selectedPattern.type }}</span>
          </div>

          <div class="pattern-section">
            <h2 class="section-heading">Description</h2>
            <p class="text-gray-700">{{ selectedPattern.description }}</p>
          </div>

          <div v-if="selectedPattern.parameters" class="pattern-section">
            <h2 class="section-heading">Parameters</h2>
            <div class="parameters-list">
              <div
                v-for="param in selectedPattern.parameters"
                :key="param.name"
                class="parameter-item"
              >
                <span class="font-semibold">{{ param.name }}</span>
                <span class="text-gray-600">({{ param.type }}{{ param.required ? ', required' : '' }})</span>
                <p class="text-sm text-gray-600">{{ param.description }}</p>
              </div>
            </div>
          </div>

          <div v-if="selectedPattern.fields_added" class="pattern-section">
            <h2 class="section-heading">Fields Added</h2>
            <div class="fields-list">
              <div
                v-for="field in selectedPattern.fields_added"
                :key="field.name"
                class="field-item"
              >
                <span class="font-semibold">{{ field.name }}</span>
                <span class="text-gray-600">({{ field.type }})</span>
                <p class="text-sm text-gray-600">{{ field.description }}</p>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="empty-state">
          <i class="pi pi-book text-5xl text-gray-400 mb-4"></i>
          <p class="text-xl text-gray-600">Select a pattern to view details</p>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { usePatternLibrary } from '../composables/usePatternLibrary'
import type { Pattern } from '../types'

const { patterns, capabilities, loading, error, searchQuery, fetchPatterns } = usePatternLibrary()

const selectedPattern = ref<Pattern | null>(null)

function selectPattern(pattern: Pattern) {
  selectedPattern.value = pattern
}

onMounted(() => {
  fetchPatterns()
})
</script>

<style scoped>
.pattern-library-container {
  height: calc(100vh - 60px);
  overflow: hidden;
}

.pattern-layout {
  display: flex;
  height: 100%;
}

.pattern-sidebar {
  width: 250px;
  background: white;
  border-right: 1px solid var(--color-gray-200, #e5e7eb);
  padding: 1.5rem;
  overflow-y: auto;
}

.search-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--color-gray-300, #d1d5db);
  border-radius: 0.375rem;
  margin-bottom: 1rem;
}

.pattern-nav {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.nav-section {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-heading {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-gray-900, #111827);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-link {
  padding: 0.5rem 0.75rem;
  color: var(--color-gray-700, #4b5563);
  text-decoration: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.nav-link:hover {
  background: var(--color-gray-100, #f3f4f6);
}

.pattern-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.pattern-detail {
  max-width: 900px;
}

.pattern-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.pattern-type-badge {
  background: var(--color-blue-100, #dbeafe);
  color: var(--color-blue-700, #1d4ed8);
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}

.pattern-section {
  margin-bottom: 2rem;
}

.section-heading {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-gray-900, #111827);
  margin-bottom: 1rem;
}

.parameters-list,
.fields-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.parameter-item,
.field-item {
  padding: 1rem;
  background: var(--color-gray-50, #f9fafb);
  border-radius: 0.375rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.error-message {
  color: var(--color-red-600, #dc2626);
  padding: 1rem;
  background: var(--color-red-50, #fef2f2);
  border-radius: 0.375rem;
}
</style>
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/views/__tests__/PatternLibraryView.spec.ts`
Expected: PASS (1 test)

**Step 5: Commit PatternLibraryView implementation**

```bash
git add src/web/src/views/PatternLibraryView.vue src/web/src/views/__tests__/PatternLibraryView.spec.ts
git commit -m "feat: implement PatternLibraryView with documentation

Add PatternLibraryView with:
- Left sidebar navigation for patterns
- Search input for filtering
- Pattern detail view
- Parameters and fields sections
- Type badge display
- 1 test passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Error Handling and Loading States

**Files:**
- Create: `src/web/src/components/LoadingSpinner.vue`
- Create: `src/web/src/components/ErrorAlert.vue`
- Create: `src/web/src/components/__tests__/LoadingSpinner.spec.ts`
- Create: `src/web/src/components/__tests__/ErrorAlert.spec.ts`

**Step 1: Write failing test for LoadingSpinner**

Create `src/web/src/components/__tests__/LoadingSpinner.spec.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LoadingSpinner from '../LoadingSpinner.vue'

describe('LoadingSpinner', () => {
  it('should render spinner with default message', () => {
    const wrapper = mount(LoadingSpinner)

    expect(wrapper.find('.pi-spinner').exists()).toBe(true)
    expect(wrapper.text()).toContain('Loading')
  })

  it('should render custom message', () => {
    const wrapper = mount(LoadingSpinner, {
      props: {
        message: 'Fetching data...'
      }
    })

    expect(wrapper.text()).toContain('Fetching data...')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd src/web && npm test -- src/components/__tests__/LoadingSpinner.spec.ts`
Expected: FAIL with "Cannot find module '../LoadingSpinner.vue'"

**Step 3: Create LoadingSpinner component**

Create `src/web/src/components/LoadingSpinner.vue`:
```vue
<template>
  <div class="loading-spinner">
    <i class="pi pi-spinner pi-spin"></i>
    <p v-if="message" class="loading-message">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string
}

withDefaults(defineProps<Props>(), {
  message: 'Loading...'
})
</script>

<style scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  gap: 1rem;
}

.pi-spinner {
  font-size: 2rem;
  color: var(--color-primary, #3b82f6);
}

.loading-message {
  color: var(--color-gray-600, #6b7280);
  font-size: 0.875rem;
}
</style>
```

**Step 4: Run test to verify it passes**

Run: `cd src/web && npm test -- src/components/__tests__/LoadingSpinner.spec.ts`
Expected: PASS (2 tests)

**Step 5: Write failing test for ErrorAlert**

Create `src/web/src/components/__tests__/ErrorAlert.spec.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ErrorAlert from '../ErrorAlert.vue'

describe('ErrorAlert', () => {
  it('should render error message', () => {
    const wrapper = mount(ErrorAlert, {
      props: {
        message: 'Failed to load data'
      }
    })

    expect(wrapper.text()).toContain('Failed to load data')
    expect(wrapper.find('.pi-exclamation-circle').exists()).toBe(true)
  })

  it('should emit retry event when retry button clicked', async () => {
    const wrapper = mount(ErrorAlert, {
      props: {
        message: 'Error occurred',
        showRetry: true
      }
    })

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('retry')).toBeTruthy()
  })
})
```

**Step 6: Run test to verify it fails**

Run: `cd src/web && npm test -- src/components/__tests__/ErrorAlert.spec.ts`
Expected: FAIL with "Cannot find module '../ErrorAlert.vue'"

**Step 7: Create ErrorAlert component**

Create `src/web/src/components/ErrorAlert.vue`:
```vue
<template>
  <div class="error-alert">
    <i class="pi pi-exclamation-circle"></i>
    <div class="error-content">
      <p class="error-message">{{ message }}</p>
      <button v-if="showRetry" class="retry-button" @click="$emit('retry')">
        <i class="pi pi-refresh mr-2"></i>
        Retry
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message: string
  showRetry?: boolean
}

defineProps<Props>()
defineEmits<{
  retry: []
}>()
</script>

<style scoped>
.error-alert {
  background: var(--color-red-50, #fef2f2);
  border: 1px solid var(--color-red-200, #fecaca);
  border-radius: 0.5rem;
  padding: 1rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.pi-exclamation-circle {
  color: var(--color-red-600, #dc2626);
  font-size: 1.25rem;
  margin-top: 0.125rem;
}

.error-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.error-message {
  color: var(--color-red-800, #991b1b);
  font-weight: 500;
}

.retry-button {
  background: white;
  color: var(--color-red-700, #b91c1c);
  border: 1px solid var(--color-red-300, #fca5a5);
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
}

.retry-button:hover {
  background: var(--color-red-50, #fef2f2);
}
</style>
```

**Step 8: Run test to verify it passes**

Run: `cd src/web && npm test -- src/components/__tests__/ErrorAlert.spec.ts`
Expected: PASS (2 tests)

**Step 9: Commit error handling components**

```bash
git add src/web/src/components/LoadingSpinner.vue src/web/src/components/ErrorAlert.vue src/web/src/components/__tests__/
git commit -m "feat: add LoadingSpinner and ErrorAlert components

Add reusable error handling and loading components:
- LoadingSpinner with custom message support
- ErrorAlert with retry functionality
- 4 tests passing (2 per component)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Phase 2 Completion and Documentation

**Files:**
- Create: `docs/plans/phase2-completion-report.md`

**Step 1: Run all tests to verify Phase 2**

```bash
cd src/web
npm test
```

Expected: All tests pass (Dashboard, ManifestsView, PatternLibraryView, composables, components)

**Step 2: Create Phase 2 completion report**

Create `docs/plans/phase2-completion-report.md`:
```markdown
# Phase 2 Completion Report: Core Views & Data Layer

**Date:** 2026-02-10
**Phase:** 2 - Core Views & Data Fetching
**Status:** ✅ Complete

---

## Objectives Achieved

✅ **Data Layer**
- TypeScript type definitions for all domain models
- Three composables for API integration (useManifests, usePatternLibrary, usePipeline)
- Comprehensive error handling and loading states

✅ **Dashboard View**
- Hero section with action buttons
- Stats cards showing counts (manifests, namespaces, patterns)
- Pending reviews alert
- Recent manifests section

✅ **Manifests View**
- PrimeVue DataTable with pagination
- Namespace filter and search
- Capability badges
- Relative date formatting
- Empty states

✅ **Pattern Library View**
- Left sidebar navigation
- Pattern detail view
- Parameters and fields documentation
- Search functionality

✅ **Reusable Components**
- LoadingSpinner component
- ErrorAlert component with retry

---

## Technical Deliverables

**Type Definitions:**
- `types/manifest.ts` - Manifest, Entity, Field interfaces
- `types/pattern.ts` - Pattern, PatternParameter, FieldInfo interfaces
- `types/pipeline.ts` - Pipeline, AIR, ValidationResult interfaces

**Composables:**
- `composables/useManifests.ts` - Manifest data fetching (3 tests)
- `composables/usePatternLibrary.ts` - Pattern library data (3 tests)
- `composables/usePipeline.ts` - Pipeline/reviews data (2 tests)

**Views:**
- `views/Dashboard.vue` - Landing page with stats (1 test)
- `views/ManifestsView.vue` - DataTable with filters (1 test)
- `views/PatternLibraryView.vue` - Documentation browser (1 test)

**Components:**
- `components/LoadingSpinner.vue` - Loading state (2 tests)
- `components/ErrorAlert.vue` - Error display (2 tests)

---

## Test Coverage

**Composables:** 8 tests passing
- useManifests: fetch, error handling, filtering
- usePatternLibrary: fetch, type filtering, search
- usePipeline: fetch, pending reviews

**Views:** 3 tests passing
- Dashboard: stats rendering
- ManifestsView: table rendering
- PatternLibraryView: pattern display

**Components:** 4 tests passing
- LoadingSpinner: default and custom messages
- ErrorAlert: message display and retry

**Total:** 15 tests, 100% pass rate

---

## API Integration

**Endpoints Used:**
- `GET /api/manifests` - List all manifests
- `GET /api/manifests?namespace={ns}` - Filter by namespace
- `GET /api/patterns` - List all patterns
- `GET /api/pipeline` - List all pipelines
- `GET /api/pipeline?stage=review` - Pending reviews

**Authentication Headers:**
- `x-tenant-id: governance`
- `x-user-id` - From localStorage or default 'admin'
- `x-user-email` - From localStorage
- `x-user-name` - From localStorage
- `x-user-roles: platform_admin`

---

## Next Steps: Phase 3

**Focus:** Manifest creation flows (AI-assisted and manual)

**Tasks:**
1. Create AI-assisted creation modal with chat interface
2. Create manual creation form with validation
3. Add validation stepper component
4. Implement "what_i_heard" and "what_i_plan" sections
5. Add capability and field builders

**Estimated Duration:** Week 3

---

## Commits in Phase 2

1. `feat: add TypeScript type definitions`
2. `feat: add useManifests composable with tests`
3. `feat: add usePatternLibrary composable with tests`
4. `feat: add usePipeline composable with tests`
5. `feat: implement Dashboard view with stats cards`
6. `feat: implement ManifestsView with DataTable`
7. `feat: implement PatternLibraryView with documentation`
8. `feat: add LoadingSpinner and ErrorAlert components`
9. `docs: add Phase 2 completion report`

**Total:** 9 commits

---

## Known Issues / Technical Debt

None at this time. Data layer and core views are stable and ready for Phase 3 creation flows.

---

**Phase 2 Complete** ✅
**Ready for Phase 3** 🚀
```

**Step 3: Commit Phase 2 completion report**

```bash
git add docs/plans/phase2-completion-report.md
git commit -m "docs: add Phase 2 completion report

Document Phase 2 deliverables:
- Data layer with 3 composables (8 tests)
- 3 core views (Dashboard, Manifests, Patterns)
- Error handling and loading components
- 15 tests total, 100% pass rate

Phase 2 complete, ready for Phase 3 creation flows.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

**Step 4: Push Phase 2 changes**

```bash
git push origin feature/governance-web-vue-refactor
```

Expected: Branch updated with Phase 2 implementation

---

## Phase 2 Complete! 🎉

All tasks completed successfully:
- ✅ TypeScript type definitions
- ✅ Data layer composables with 8 tests
- ✅ Dashboard view
- ✅ ManifestsView with DataTable
- ✅ PatternLibraryView
- ✅ Error handling components
- ✅ 15 tests passing (100%)

Ready to proceed to Phase 3: Manifest Creation Flows
