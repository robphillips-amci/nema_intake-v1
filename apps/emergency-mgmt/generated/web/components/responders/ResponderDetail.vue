<!-- Generated: components/responders/ResponderDetail.vue -->
<template>
  <div v-if="responder" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ responder.contact_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/responders/${responder.id}/edit`)"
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
              <label>User Id</label>
              <span>{{ responder.user_id }}</span>
            </div>

            <div class="detail-field">
              <label>Certifications</label>
              <span>{{ responder.certifications }}</span>
            </div>

            <div class="detail-field">
              <label>Specialties</label>
              <span>{{ responder.specialties }}</span>
            </div>

            <div class="detail-field">
              <label>Availability Status</label>
              <Tag :value="responder.availability_status" />
            </div>

            <div class="detail-field">
              <label>Contact Number</label>
              <span>{{ responder.contact_number }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ResponderLifecycleActions
            :responder="responder"
            @transition="handleTransition"
          />
        </template>
      </Card>



      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <ResponderAuditViewer :responder-id="responder.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested responder could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useResponders } from '../../composables/useResponders';
import type { Responder } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ResponderLifecycleActions from './ResponderLifecycleActions.vue';
import ResponderAuditViewer from './ResponderAuditViewer.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useResponders();

const responder = ref<Responder | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  responder.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this responder?')) return;

  await remove(responder.value!.id);
  router.push('/responders');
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
