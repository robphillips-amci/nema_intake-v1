<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div class="sidebar-toggle" @click="$emit('toggle')">
      <i :class="collapsed ? 'pi pi-angle-right' : 'pi pi-angle-left'"></i>
    </div>
    <nav class="sidebar-nav">
      <div v-for="entity in entities" :key="entity.name" class="nav-group">
        <router-link :to="entity.route" class="nav-item" :title="collapsed ? entity.plural : ''">
          <span class="nav-icon">{{ getIcon(entity.name) }}</span>
          <span class="nav-text" v-show="!collapsed">{{ entity.plural }}</span>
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
  collapsed: boolean;
}>();

defineEmits<{
  toggle: [];
}>();

const getIcon = (entityName: string): string => {
  const iconMap: Record<string, string> = {
    Application: '📝',
    ChildcareEnrollment: '👶',
    Document: '📄',
    EligibilityDetermination: '✅',
    EligibilityRule: '📏',
    Enrollment: '📋',
    FamilyCase: '👨‍👩‍👧',
    Household: '🏠',
    Person: '👤',
    Program: '🎯',
    Referral: '🔗',
    Service: '🛠️',
    Task: '✓',
    Volunteer: '🤝',
    WeatherizationProject: '🌡️',
  };
  return iconMap[entityName] || '📋';
};
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: white;
  border-right: 1px solid #e2e8f0;
  overflow-y: auto;
  transition: width 0.2s ease;
  position: relative;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-toggle {
  position: absolute;
  top: 12px;
  right: -12px;
  width: 24px;
  height: 24px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.2s;
}

.sidebar-toggle:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.sidebar-toggle i {
  font-size: 0.75rem;
  color: #64748b;
}

.sidebar-nav {
  padding: 1rem 0;
  padding-top: 2.5rem;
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
  white-space: nowrap;
  overflow: hidden;
}

.sidebar.collapsed .nav-item {
  padding: 0.75rem;
  justify-content: center;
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

.sidebar.collapsed .nav-item.router-link-active {
  border-right: none;
  border-left: 3px solid #2563eb;
}

.nav-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.nav-text {
  font-size: 0.875rem;
  font-weight: 500;
}
</style>
