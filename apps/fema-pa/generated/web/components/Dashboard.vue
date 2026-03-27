<template>
  <div class="dashboard">
    <h2 class="dashboard-title">Dashboard</h2>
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
const entities = [
  {
    "name": "CostLineItem",
    "plural": "costlineitems",
    "route": "/costlineitems",
    "capabilities": [
      "audit"
    ]
  },
  {
    "name": "DamageAssessment",
    "plural": "damageassessments",
    "route": "/damageassessments",
    "capabilities": [
      "audit",
      "assignment",
      "lifecycle"
    ]
  },
  {
    "name": "Documentation",
    "plural": "documentations",
    "route": "/documentations",
    "capabilities": [
      "audit"
    ]
  },
  {
    "name": "Equipment",
    "plural": "equipment",
    "route": "/equipment",
    "capabilities": [
      "audit",
      "lifecycle"
    ]
  },
  {
    "name": "Facility",
    "plural": "facilities",
    "route": "/facilities",
    "capabilities": [
      "audit",
      "lifecycle"
    ]
  },
  {
    "name": "MutualAidAgreement",
    "plural": "mutualaidagreements",
    "route": "/mutualaidagreements",
    "capabilities": [
      "audit",
      "lifecycle"
    ]
  },
  {
    "name": "Personnel",
    "plural": "personnel",
    "route": "/personnel",
    "capabilities": [
      "audit",
      "lifecycle"
    ]
  },
  {
    "name": "Policy",
    "plural": "policies",
    "route": "/policies",
    "capabilities": [
      "audit",
      "approval",
      "lifecycle"
    ]
  },
  {
    "name": "ProjectWorksheet",
    "plural": "projectworksheets",
    "route": "/projectworksheets",
    "capabilities": [
      "audit",
      "assignment",
      "approval",
      "sla",
      "lifecycle"
    ]
  },
  {
    "name": "SpecialConsideration",
    "plural": "specialconsiderations",
    "route": "/specialconsiderations",
    "capabilities": [
      "audit",
      "lifecycle"
    ]
  }
];
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.dashboard-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 2rem;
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
