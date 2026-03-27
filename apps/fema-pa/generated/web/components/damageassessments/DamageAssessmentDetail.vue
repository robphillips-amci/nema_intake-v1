<!-- Generated: components/damageassessments/DamageAssessmentDetail.vue -->
<template>
  <div v-if="damageassessment" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ damageassessment.assessment_id }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/damageassessments/${damageassessment.id}/edit`)"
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
              <label>Assessment Id</label>
              <span>{{ damageassessment.assessment_id }}</span>
            </div>

            <div class="detail-field">
              <label>Facility Id</label>
              <RouterLink :to="`/facilities/${damageassessment.facility_id}`" class="link">
                {{ damageassessment.facility_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Disaster Number</label>
              <span>{{ damageassessment.disaster_number }}</span>
            </div>

            <div class="detail-field">
              <label>Assessment Date</label>
              <span>{{ new Date(damageassessment.assessment_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Assessor Name</label>
              <span>{{ damageassessment.assessor_name }}</span>
            </div>

            <div class="detail-field">
              <label>Damage Category</label>
              <Tag :value="damageassessment.damage_category" />
            </div>

            <div class="detail-field">
              <label>Estimated Damage Cost</label>
              <span>{{ damageassessment.estimated_damage_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Damage Photos</label>
              <span>{{ damageassessment.damage_photos }}</span>
            </div>

            <div class="detail-field">
              <label>Gps Coordinates</label>
              <span>{{ damageassessment.gps_coordinates }}</span>
            </div>

            <div class="detail-field">
              <label>In Designated Area</label>
              <Tag :value="damageassessment.in_designated_area ? 'Yes' : 'No'" :severity="damageassessment.in_designated_area ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Preliminary Eligibility</label>
              <Tag :value="damageassessment.preliminary_eligibility" />
            </div>

            <div class="detail-field">
              <label>Recommended Category</label>
              <Tag :value="damageassessment.recommended_category" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <DamageAssessmentLifecycleActions
            :damageassessment="damageassessment"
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
              <span>{{ damageassessment.assigned_to || 'Unassigned' }}</span>
            </div>
            <Button
              label="Reassign"
              icon="pi pi-user"
              @click="showAssignmentDialog = true"
            />
          </div>
        </template>
      </Card>

      <DamageAssessmentAssignmentDialog
        v-model:visible="showAssignmentDialog"
        :damageassessment-id="damageassessment.id"
        @assigned="loadData"
      />

      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <DamageAssessmentAuditViewer :damageassessment-id="damageassessment.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested damageassessment could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useDamageAssessments } from '../../composables/useDamageAssessments';
import type { DamageAssessment } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import DamageAssessmentLifecycleActions from './DamageAssessmentLifecycleActions.vue';
import DamageAssessmentAuditViewer from './DamageAssessmentAuditViewer.vue';
import DamageAssessmentAssignmentDialog from './DamageAssessmentAssignmentDialog.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useDamageAssessments();

const damageassessment = ref<DamageAssessment | null>(null);
const showAssignmentDialog = ref(false);

const loadData = async () => {
  const id = route.params.id as string;
  damageassessment.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this damageassessment?')) return;

  await remove(damageassessment.value!.id);
  router.push('/damageassessments');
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
