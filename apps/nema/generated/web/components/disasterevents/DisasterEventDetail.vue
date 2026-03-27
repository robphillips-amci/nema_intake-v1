<!-- Generated: components/disasterevents/DisasterEventDetail.vue -->
<template>
  <div v-if="disasterevent" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ disasterevent.disaster_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/disasterevents/${disasterevent.id}/edit`)"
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
              <label>Disaster Number</label>
              <span>{{ disasterevent.disaster_number }}</span>
            </div>

            <div class="detail-field">
              <label>Disaster Name</label>
              <span>{{ disasterevent.disaster_name }}</span>
            </div>

            <div class="detail-field">
              <label>Disaster Type</label>
              <Tag :value="disasterevent.disaster_type" />
            </div>

            <div class="detail-field">
              <label>State Abbr</label>
              <span>{{ disasterevent.state_abbr }}</span>
            </div>

            <div class="detail-field">
              <label>Declared Counties</label>
              <span>{{ disasterevent.declared_counties }}</span>
            </div>

            <div class="detail-field">
              <label>Declaration Date</label>
              <span>{{ new Date(disasterevent.declaration_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Incident Period Start</label>
              <span>{{ new Date(disasterevent.incident_period_start).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Incident Period End</label>
              <span>{{ new Date(disasterevent.incident_period_end).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Intake Open Date</label>
              <span>{{ new Date(disasterevent.intake_open_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Intake Close Date</label>
              <span>{{ new Date(disasterevent.intake_close_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Fema Ia Available</label>
              <Tag :value="disasterevent.fema_ia_available ? 'Yes' : 'No'" :severity="disasterevent.fema_ia_available ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Sba Loans Available</label>
              <Tag :value="disasterevent.sba_loans_available ? 'Yes' : 'No'" :severity="disasterevent.sba_loans_available ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Contact Phone</label>
              <span>{{ disasterevent.contact_phone }}</span>
            </div>

            <div class="detail-field">
              <label>Is Active</label>
              <Tag :value="disasterevent.is_active ? 'Yes' : 'No'" :severity="disasterevent.is_active ? 'success' : 'secondary'" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <DisasterEventLifecycleActions
            :disasterevent="disasterevent"
            @transition="handleTransition"
          />
        </template>
      </Card>




    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested disasterevent could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useDisasterEvents } from '../../composables/useDisasterEvents';
import type { DisasterEvent } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import DisasterEventLifecycleActions from './DisasterEventLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useDisasterEvents();

const disasterevent = ref<DisasterEvent | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  disasterevent.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this disasterevent?')) return;

  await remove(disasterevent.value!.id);
  router.push('/disasterevents');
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
