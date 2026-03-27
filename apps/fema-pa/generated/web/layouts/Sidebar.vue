<template>
  <aside class="sidebar">
    <nav class="sidebar-nav">
      <div v-for="entity in entities" :key="entity.name" class="nav-group">
        <router-link :to="entity.route" class="nav-item">
          <span class="nav-icon">📋</span>
          <span class="nav-text">{{ entity.plural }}</span>
        </router-link>
      </div>
    </nav>
  </aside>
</template>

<script setup lang="ts">
interface Entity {
  name: string;
  plural: string;
  route: string;
}

defineProps<{
  entities: Entity[];
}>();
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: white;
  border-right: 1px solid #e2e8f0;
  overflow-y: auto;
}

.sidebar-nav {
  padding: 1rem 0;
}

.nav-group {
  margin-bottom: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  color: #64748b;
  text-decoration: none;
  transition: all 0.2s;
  text-transform: capitalize;
}

.nav-item:hover {
  background: #f8fafc;
  color: #1e293b;
}

.nav-item.router-link-active {
  background: #eff6ff;
  color: #2563eb;
  border-right: 3px solid #2563eb;
}

.nav-icon {
  font-size: 1.25rem;
}

.nav-text {
  font-size: 0.875rem;
  font-weight: 500;
}
</style>
