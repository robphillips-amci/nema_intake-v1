<template>
  <div id="app" class="app-layout">
    <!-- Mobile overlay -->
    <div
      v-if="!sidebarCollapsed"
      class="mobile-overlay md:hidden"
      @click="sidebarCollapsed = true"
    ></div>

    <Sidebar
      :pending-reviews-count="pendingReviewsCount"
      :is-collapsed="sidebarCollapsed"
      @toggle="sidebarCollapsed = !sidebarCollapsed"
      @navigate="sidebarCollapsed = true"
    />

    <!-- Mobile header with hamburger -->
    <header class="mobile-header md:hidden">
      <button
        class="hamburger"
        @click="sidebarCollapsed = false"
        aria-label="Open sidebar"
      >
        <i class="pi pi-bars"></i>
      </button>
      <h1 class="text-lg font-bold">Cohesive</h1>
    </header>

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'

const pendingReviewsCount = ref(0)
const sidebarCollapsed = ref(true) // Collapsed by default on mobile

// TODO: Fetch pending reviews count from API
onMounted(async () => {
  // Placeholder - will be implemented when usePipeline composable is ready
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f9fafb;
}

.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.mobile-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: none; /* Hidden by default */
  align-items: center;
  padding: 0 1rem;
  gap: 1rem;
  z-index: 998;
}

/* Mobile: show mobile header */
@media (max-width: 768px) {
  .mobile-header {
    display: flex;
  }
}

.hamburger {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: #4b5563;
  font-size: 1.5rem;
}

.hamburger:hover {
  color: #1f2937;
}

.main-content {
  flex: 1;
  margin-left: 250px; /* Sidebar width */
  min-height: 100vh;
  overflow-y: auto;
  padding: 2rem;
  background: #f5f5f5;
}

/* Mobile: remove sidebar margin, add header space */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding-top: calc(60px + 2rem); /* Mobile header height + content padding */
  }
}
</style>
