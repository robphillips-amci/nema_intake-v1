<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h2 class="dashboard-title">Dashboard</h2>
      <div class="demo-actions">
        <Button
          label="Generate Demo Data"
          icon="pi pi-sparkles"
          :loading="demoLoading"
          @click="handleGenerateDemoData"
          class="p-button-outlined"
        />
        <Button
          label="Clear Demo Data"
          icon="pi pi-trash"
          :loading="demoLoading"
          @click="handleClearDemoData"
          class="p-button-outlined p-button-secondary"
        />
      </div>
    </div>
    <div class="entity-grid">
      <router-link
        v-for="entity in entities"
        :key="entity.name"
        :to="entity.route"
        class="entity-card"
      >
        <h3 class="entity-name">{{ entity.plural }}</h3>
        <div class="entity-capabilities">
          <span
            v-for="cap in entity.capabilities"
            :key="cap"
            class="capability-badge"
          >
            {{ cap }}
          </span>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Button from 'primevue/button';
import { useDemoData } from '../../../custom/web/composables/useDemoData.js';

const { loading: demoLoading, generateDemoData, clearDemoData } = useDemoData();

const handleGenerateDemoData = async () => {
  try {
    await generateDemoData(6); // Generate 6 households (one of each scenario)
  } catch (error) {
    // Error is already handled by the composable
  }
};

const handleClearDemoData = async () => {
  try {
    await clearDemoData();
  } catch (error) {
    // Error is already handled by the composable
  }
};

const entities = [
  {
    "name": "Application",
    "plural": "applications",
    "route": "/applications",
    "capabilities": [
      null,
      null,
      null,
      null
    ]
  },
  {
    "name": "ChildcareEnrollment",
    "plural": "childcareenrollments",
    "route": "/childcareenrollments",
    "capabilities": [
      null,
      null,
      null
    ]
  },
  {
    "name": "Document",
    "plural": "documents",
    "route": "/documents",
    "capabilities": [
      null
    ]
  },
  {
    "name": "EligibilityDetermination",
    "plural": "eligibilitydeterminations",
    "route": "/eligibilitydeterminations",
    "capabilities": [
      null,
      null
    ]
  },
  {
    "name": "EligibilityRule",
    "plural": "eligibilityrules",
    "route": "/eligibilityrules",
    "capabilities": [
      null
    ]
  },
  {
    "name": "Enrollment",
    "plural": "enrollments",
    "route": "/enrollments",
    "capabilities": [
      null,
      null,
      null
    ]
  },
  {
    "name": "FamilyCase",
    "plural": "familycases",
    "route": "/familycases",
    "capabilities": [
      null,
      null,
      null
    ]
  },
  {
    "name": "Household",
    "plural": "households",
    "route": "/households",
    "capabilities": [
      null,
      null
    ]
  },
  {
    "name": "Person",
    "plural": "people",
    "route": "/people",
    "capabilities": [
      null
    ]
  },
  {
    "name": "Program",
    "plural": "programs",
    "route": "/programs",
    "capabilities": [
      null,
      null
    ]
  },
  {
    "name": "Referral",
    "plural": "referrals",
    "route": "/referrals",
    "capabilities": [
      null,
      null
    ]
  },
  {
    "name": "Service",
    "plural": "services",
    "route": "/services",
    "capabilities": [
      null
    ]
  },
  {
    "name": "Task",
    "plural": "tasks",
    "route": "/tasks",
    "capabilities": [
      null,
      null,
      null,
      null
    ]
  },
  {
    "name": "Volunteer",
    "plural": "volunteers",
    "route": "/volunteers",
    "capabilities": [
      null,
      null,
      null
    ]
  },
  {
    "name": "WeatherizationProject",
    "plural": "weatherizationprojects",
    "route": "/weatherizationprojects",
    "capabilities": [
      null,
      null,
      null,
      null,
      null
    ]
  }
];
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.dashboard-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.demo-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.entity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.entity-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s;
}

.entity-card:hover {
  border-color: #2563eb;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
  transform: translateY(-2px);
}

.entity-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1rem 0;
  text-transform: capitalize;
}

.entity-capabilities {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.capability-badge {
  background: #eff6ff;
  color: #2563eb;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}
</style>
