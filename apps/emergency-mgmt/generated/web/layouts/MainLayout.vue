<template>
  <div class="main-layout">
    <Header />
    <div class="layout-container">
      <Sidebar :entities="entities" />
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
import { ChatWidget } from '@cohesive/mcp/vue';
import Header from './Header.vue';
import Sidebar from './Sidebar.vue';

const entities = [
  {
    "name": "Document",
    "plural": "documents",
    "route": "/documents"
  },
  {
    "name": "DocumentVersion",
    "plural": "documentversions",
    "route": "/documentversions"
  },
  {
    "name": "Incident",
    "plural": "incidents",
    "route": "/incidents"
  },
  {
    "name": "IncidentUpdate",
    "plural": "incidentupdates",
    "route": "/incidentupdates"
  },
  {
    "name": "Location",
    "plural": "locations",
    "route": "/locations"
  },
  {
    "name": "Resource",
    "plural": "resources",
    "route": "/resources"
  },
  {
    "name": "Responder",
    "plural": "responders",
    "route": "/responders"
  },
  {
    "name": "Team",
    "plural": "teams",
    "route": "/teams"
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
