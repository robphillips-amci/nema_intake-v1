<!-- Generated: components/resources/ResourceDetail.vue -->
<template>
  <div v-if="resource" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ resource.name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/resources/${resource.id}/edit`)"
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
              <label>Name</label>
              <span>{{ resource.name }}</span>
            </div>

            <div class="detail-field">
              <label>Type</label>
              <Tag :value="resource.type" />
            </div>

            <div class="detail-field">
              <label>Quantity</label>
              <span>{{ resource.quantity }}</span>
            </div>

            <div class="detail-field">
              <label>Location Ref</label>
              <RouterLink :to="`/entities/${resource.location_ref}`" class="link">
                {{ resource.location_ref }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Incident Ref</label>
              <RouterLink :to="`/entities/${resource.incident_ref}`" class="link">
                {{ resource.incident_ref }}
              </RouterLink>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ResourceLifecycleActions
            :resource="resource"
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
              <span>{{ resource.assigned_to || 'Unassigned' }}</span>
            </div>
            <Button
              label="Reassign"
              icon="pi pi-user"
              @click="showAssignmentDialog = true"
            />
          </div>
        </template>
      </Card>

      <ResourceAssignmentDialog
        v-model:visible="showAssignmentDialog"
        :resource-id="resource.id"
        @assigned="loadData"
      />

      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <ResourceAuditViewer :resource-id="resource.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested resource could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useResources } from '../../composables/useResources';
import type { Resource } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ResourceLifecycleActions from './ResourceLifecycleActions.vue';
import ResourceAuditViewer from './ResourceAuditViewer.vue';
import ResourceAssignmentDialog from './ResourceAssignmentDialog.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useResources();

const resource = ref<Resource | null>(null);
const showAssignmentDialog = ref(false);

const loadData = async () => {
  const id = route.params.id as string;
  resource.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this resource?')) return;

  await remove(resource.value!.id);
  router.push('/resources');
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
