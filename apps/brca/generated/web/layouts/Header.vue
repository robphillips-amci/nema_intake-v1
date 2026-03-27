<script setup lang="ts">
import cohesiveLogo from '@cohesive/ui/assets/logo.svg';
</script>

<template>
  <header class="header">
    <div class="header-content">
      <div class="header-left">
        <div class="logo">
          <img :src="cohesiveLogo" alt="Cohesive Logo" width="32" height="32" />
        </div>
        <div class="branding">
          <div class="platform-name">Cohesive</div>
          <div class="app-title">Application</div>
        </div>
      </div>
      <nav class="header-nav">
        <router-link to="/" class="nav-link">Dashboard</router-link>
        <span class="user-info">Admin</span>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: #1e293b;
  color: white;
  padding: 0 2rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  max-width: 1400px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
}

.branding {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.platform-name {
  font-size: 0.75rem;
  font-weight: 500;
  color: #3b82f6;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.app-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.2;
}

.header-nav {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-link {
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.2s;
  font-size: 0.875rem;
}

.nav-link:hover {
  color: white;
}

.user-info {
  color: #94a3b8;
  font-size: 0.875rem;
}
</style>
