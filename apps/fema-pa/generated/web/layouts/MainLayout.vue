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
    "name": "CostLineItem",
    "plural": "costlineitems",
    "route": "/costlineitems"
  },
  {
    "name": "DamageAssessment",
    "plural": "damageassessments",
    "route": "/damageassessments"
  },
  {
    "name": "Documentation",
    "plural": "documentations",
    "route": "/documentations"
  },
  {
    "name": "Equipment",
    "plural": "equipment",
    "route": "/equipment"
  },
  {
    "name": "Facility",
    "plural": "facilities",
    "route": "/facilities"
  },
  {
    "name": "MutualAidAgreement",
    "plural": "mutualaidagreements",
    "route": "/mutualaidagreements"
  },
  {
    "name": "Personnel",
    "plural": "personnel",
    "route": "/personnel"
  },
  {
    "name": "Policy",
    "plural": "policies",
    "route": "/policies"
  },
  {
    "name": "ProjectWorksheet",
    "plural": "projectworksheets",
    "route": "/projectworksheets"
  },
  {
    "name": "SpecialConsideration",
    "plural": "specialconsiderations",
    "route": "/specialconsiderations"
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
