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
