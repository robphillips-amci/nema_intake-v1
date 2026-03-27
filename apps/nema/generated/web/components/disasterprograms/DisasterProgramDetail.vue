<!-- Generated: components/disasterprograms/DisasterProgramDetail.vue -->
<template>
  <div v-if="disasterprogram" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ disasterprogram.custom_instructions }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/disasterprograms/${disasterprogram.id}/edit`)"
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
              <label>Disaster Event Id</label>
              <RouterLink :to="`/disaster_events/${disasterprogram.disaster_event_id}`" class="link">
                {{ disasterprogram.disaster_event_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Program Id</label>
              <RouterLink :to="`/programs/${disasterprogram.program_id}`" class="link">
                {{ disasterprogram.program_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Is Active</label>
              <Tag :value="disasterprogram.is_active ? 'Yes' : 'No'" :severity="disasterprogram.is_active ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Funding Available</label>
              <span>{{ disasterprogram.funding_available }}</span>
            </div>

            <div class="detail-field">
              <label>Funding Used</label>
              <span>{{ disasterprogram.funding_used }}</span>
            </div>

            <div class="detail-field">
              <label>Max Applications</label>
              <span>{{ disasterprogram.max_applications }}</span>
            </div>

            <div class="detail-field">
              <label>Current Applications</label>
              <span>{{ disasterprogram.current_applications }}</span>
            </div>

            <div class="detail-field">
              <label>Priority Order</label>
              <span>{{ disasterprogram.priority_order }}</span>
            </div>

            <div class="detail-field">
              <label>Application Deadline</label>
              <span>{{ new Date(disasterprogram.application_deadline).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>






    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested disasterprogram could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useDisasterPrograms } from '../../composables/useDisasterPrograms';
import type { DisasterProgram } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useDisasterPrograms();

const disasterprogram = ref<DisasterProgram | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  disasterprogram.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this disasterprogram?')) return;

  await remove(disasterprogram.value!.id);
  router.push('/disasterprograms');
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
