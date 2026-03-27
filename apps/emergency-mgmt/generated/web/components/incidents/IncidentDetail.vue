<!-- Generated: components/incidents/IncidentDetail.vue -->
<template>
  <div v-if="incident" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ incident.title }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/incidents/${incident.id}/edit`)"
        />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          @click="handleDelete"
          :loading="loading"
        />
      </div>
    </div>

    <div class="detail-grid">
      <Card class="detail-card">
        <template #title>Details</template>
        <template #content>
          <div class="detail-fields">
            <div class="detail-field">
              <label>Title</label>
              <span>{{ incident.title }}</span>
            </div>

            <div class="detail-field">
              <label>Severity</label>
              <Tag :value="incident.severity" />
            </div>

            <div class="detail-field">
              <label>Location</label>
              <span>{{ incident.location }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <IncidentLifecycleActions
            :incident="incident"
            @transition="handleTransition"
          />
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Assignment</template>
        <template #content>
          <div class="assignment-info">
            <div class="detail-field">
              <label>Assigned To</label>
              <span>{{ incident.assigned_to || 'Unassigned' }}</span>
            </div>
            <Button
              label="Reassign"
              icon="pi pi-user"
              @click="showAssignmentDialog = true"
            />
          </div>
        </template>
      </Card>

      <IncidentAssignmentDialog
        v-model:visible="showAssignmentDialog"
        :incident-id="incident.id"
        @assigned="loadData"
      />

      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <IncidentAuditViewer :incident-id="incident.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested incident could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useIncidents } from '../../composables/useIncidents';
import type { Incident } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import IncidentLifecycleActions from './IncidentLifecycleActions.vue';
import IncidentAuditViewer from './IncidentAuditViewer.vue';
import IncidentAssignmentDialog from './IncidentAssignmentDialog.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useIncidents();

const incident = ref<Incident | null>(null);
const showAssignmentDialog = ref(false);

const loadData = async () => {
  const id = route.params.id as string;
  incident.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this incident?')) return;

  await remove(incident.value!.id);
  router.push('/incidents');
};

const handleTransition = async () => {
  await loadData();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.entity-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.detail-header h2 {
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

.detail-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-field label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.detail-field span {
  color: var(--text-color);
}

.assignment-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading,
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}
</style>
