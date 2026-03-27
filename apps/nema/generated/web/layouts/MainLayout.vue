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
    "name": "Assistance",
    "plural": "assistances",
    "route": "/assistances"
  },
  {
    "name": "DisasterEvent",
    "plural": "disasterevents",
    "route": "/disasterevents"
  },
  {
    "name": "DisasterProgram",
    "plural": "disasterprograms",
    "route": "/disasterprograms"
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
    "name": "IntakeApplication",
    "plural": "intakeapplications",
    "route": "/intakeapplications"
  },
  {
    "name": "Program",
    "plural": "programs",
    "route": "/programs"
  },
  {
    "name": "SurvivorHousehold",
    "plural": "survivorhouseholds",
    "route": "/survivorhouseholds"
  },
  {
    "name": "Survivor",
    "plural": "survivors",
    "route": "/survivors"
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
