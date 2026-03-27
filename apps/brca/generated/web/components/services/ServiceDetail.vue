<!-- Generated: components/services/ServiceDetail.vue -->
<template>
  <div v-if="service" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ service.description }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/services/${service.id}/edit`)"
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
              <label>Service Number</label>
              <span>{{ service.service_number }}</span>
            </div>

            <div class="detail-field">
              <label>Service Category</label>
              <Tag :value="service.service_category" />
            </div>

            <div class="detail-field">
              <label>Service Type</label>
              <span>{{ service.service_type }}</span>
            </div>

            <div class="detail-field">
              <label>Service Date</label>
              <span>{{ new Date(service.service_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Quantity</label>
              <span>{{ service.quantity }}</span>
            </div>

            <div class="detail-field">
              <label>Unit</label>
              <span>{{ service.unit }}</span>
            </div>

            <div class="detail-field">
              <label>Dollar Value</label>
              <span>{{ service.dollar_value }}</span>
            </div>

            <div class="detail-field">
              <label>Funding Source</label>
              <Tag :value="service.funding_source" />
            </div>

            <div class="detail-field">
              <label>Provided By</label>
              <span>{{ service.provided_by }}</span>
            </div>

            <div class="detail-field">
              <label>Location</label>
              <Tag :value="service.location" />
            </div>

            <div class="detail-field">
              <label>Follow Up Needed</label>
              <Tag :value="service.follow_up_needed ? 'Yes' : 'No'" :severity="service.follow_up_needed ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Follow Up Date</label>
              <span>{{ new Date(service.follow_up_date).toLocaleDateString() }}</span>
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
    <p>The requested service could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useServices } from '../../composables/useServices';
import type { Service } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useServices();

const service = ref<Service | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  service.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this service?')) return;

  await remove(service.value!.id);
  router.push('/services');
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
