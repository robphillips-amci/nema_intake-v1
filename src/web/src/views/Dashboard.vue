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
