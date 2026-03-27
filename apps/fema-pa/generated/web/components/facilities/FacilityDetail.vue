<!-- Generated: components/facilities/FacilityDetail.vue -->
<template>
  <div v-if="facility" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ facility.facility_id }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/facilities/${facility.id}/edit`)"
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
              <label>Facility Id</label>
              <span>{{ facility.facility_id }}</span>
            </div>

            <div class="detail-field">
              <label>Facility Name</label>
              <span>{{ facility.facility_name }}</span>
            </div>

            <div class="detail-field">
              <label>Address</label>
              <span>{{ facility.address }}</span>
            </div>

            <div class="detail-field">
              <label>Gps Coordinates</label>
              <span>{{ facility.gps_coordinates }}</span>
            </div>

            <div class="detail-field">
              <label>Year Built</label>
              <span>{{ facility.year_built }}</span>
            </div>

            <div class="detail-field">
              <label>Facility Type</label>
              <Tag :value="facility.facility_type" />
            </div>

            <div class="detail-field">
              <label>Replacement Value</label>
              <span>{{ facility.replacement_value }}</span>
            </div>

            <div class="detail-field">
              <label>Insurance Carrier</label>
              <span>{{ facility.insurance_carrier }}</span>
            </div>

            <div class="detail-field">
              <label>Insurance Coverage Amount</label>
              <span>{{ facility.insurance_coverage_amount }}</span>
            </div>

            <div class="detail-field">
              <label>Has Flood Insurance</label>
              <Tag :value="facility.has_flood_insurance ? 'Yes' : 'No'" :severity="facility.has_flood_insurance ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Flood Zone</label>
              <span>{{ facility.flood_zone }}</span>
            </div>

            <div class="detail-field">
              <label>In Sfha</label>
              <Tag :value="facility.in_sfha ? 'Yes' : 'No'" :severity="facility.in_sfha ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Historic Register Status</label>
              <Tag :value="facility.historic_register_status" />
            </div>

            <div class="detail-field">
              <label>Historic Register Id</label>
              <span>{{ facility.historic_register_id }}</span>
            </div>

            <div class="detail-field">
              <label>Pre Disaster Photos</label>
              <span>{{ facility.pre_disaster_photos }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <FacilityLifecycleActions
            :facility="facility"
            @transition="handleTransition"
          />
        </template>
      </Card>



      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <FacilityAuditViewer :facility-id="facility.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested facility could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useFacilitys } from '../../composables/useFacilitys';
import type { Facility } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import FacilityLifecycleActions from './FacilityLifecycleActions.vue';
import FacilityAuditViewer from './FacilityAuditViewer.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useFacilitys();

const facility = ref<Facility | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  facility.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this facility?')) return;

  await remove(facility.value!.id);
  router.push('/facilities');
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
