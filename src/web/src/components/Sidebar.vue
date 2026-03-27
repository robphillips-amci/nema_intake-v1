<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <div class="logo-section">
        <img
          src="@cohesive/ui/assets/logo.svg"
          alt="Cohesive Logo"
          class="logo"
        />
        <h2 class="text-xl font-bold text-gray-900">Cohesive</h2>
      </div>
      <button
        class="mobile-toggle md:hidden"
        @click="$emit('toggle')"
        aria-label="Toggle sidebar"
      >
        <i class="pi pi-bars"></i>
      </button>
    </div>

    <nav class="sidebar-nav">
      <router-link
        to="/dashboard"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-home"></i>
        <span>Dashboard</span>
      </router-link>

      <router-link
        to="/manifests"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-file"></i>
        <span>Manifests</span>
      </router-link>

      <router-link
        to="/patterns"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-book"></i>
        <span>Pattern Library</span>
      </router-link>

      <router-link
        to="/reviews"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-clipboard"></i>
        <span>Reviews</span>
        <span v-if="pendingReviewsCount > 0" class="badge">
          {{ pendingReviewsCount }}
        </span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
interface Props {
  pendingReviewsCount?: number
  isCollapsed?: boolean
}

withDefaults(defineProps<Props>(), {
  pendingReviewsCount: 0,
  isCollapsed: false
})

defineEmits<{
  toggle: []
  navigate: []
}>()
</script>

<style scoped>
.sidebar {
  width: 250px;
  height: 100vh;
  background: white;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1000;
  transition: transform 0.3s ease;
}

/* Mobile: sidebar becomes drawer */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(0);
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
  }
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  animation: logo-spin 20s linear infinite;
}

@keyframes logo-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Pause animation on hover for better UX */
.logo:hover {
  animation-play-state: paused;
}

.mobile-toggle {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: #4b5563;
  font-size: 1.25rem;
}

.mobile-toggle:hover {
  color: #1f2937;
}

.sidebar-nav {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #4b5563;
  text-decoration: none;
  border-radius: 0.375rem;
  transition: all 0.15s;
  font-weight: 500;
}

.nav-item:hover {
  background: #f3f4f6;
  color: #1f2937;
}

.nav-item.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.nav-item i {
  font-size: 1.25rem;
}

.badge {
  margin-left: auto;
  background: #ef4444;
  color: white;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-weight: 600;
  min-width: 1.5rem;
  text-align: center;
}
</style>
