<template>
  <div class="main-layout">
    <Header />
    <div class="layout-container">
      <Sidebar :entities="entities" :collapsed="sidebarCollapsed" @toggle="sidebarCollapsed = !sidebarCollapsed" />
      <main class="main-content">
        <router-view />
      </main>
    </div>
    <div class="chat-widget-container">
      <ChatWidget />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ChatWidget } from '@cohesive/mcp/vue';
import Header from './Header.vue';
import Sidebar from './Sidebar.vue';

const sidebarCollapsed = ref(false);

const entities = [
  {
    "name": "Application",
    "plural": "applications",
    "route": "/applications"
  },
  {
    "name": "ChildcareEnrollment",
    "plural": "childcareenrollments",
    "route": "/childcareenrollments"
  },
  {
    "name": "Document",
    "plural": "documents",
    "route": "/documents"
  },
  {
    "name": "EligibilityDetermination",
    "plural": "eligibilitydeterminations",
    "route": "/eligibilitydeterminations"
  },
  {
    "name": "EligibilityRule",
    "plural": "eligibilityrules",
    "route": "/eligibilityrules"
  },
  {
    "name": "Enrollment",
    "plural": "enrollments",
    "route": "/enrollments"
  },
  {
    "name": "FamilyCase",
    "plural": "familycases",
    "route": "/familycases"
  },
  {
    "name": "Household",
    "plural": "households",
    "route": "/households"
  },
  {
    "name": "Person",
    "plural": "people",
    "route": "/people"
  },
  {
    "name": "Program",
    "plural": "programs",
    "route": "/programs"
  },
  {
    "name": "Referral",
    "plural": "referrals",
    "route": "/referrals"
  },
  {
    "name": "Service",
    "plural": "services",
    "route": "/services"
  },
  {
    "name": "Task",
    "plural": "tasks",
    "route": "/tasks"
  },
  {
    "name": "Volunteer",
    "plural": "volunteers",
    "route": "/volunteers"
  },
  {
    "name": "WeatherizationProject",
    "plural": "weatherizationprojects",
    "route": "/weatherizationprojects"
  }
];
</script>

<style scoped>
.main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.layout-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  background: #f5f5f5;
}

.chat-widget-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

/* Tablet and smaller */
@media (max-width: 768px) {
  .chat-widget-container {
    bottom: 16px;
    right: 16px;
  }
}

/* Mobile */
@media (max-width: 480px) {
  .chat-widget-container {
    bottom: 12px;
    right: 12px;
  }
}
</style>
