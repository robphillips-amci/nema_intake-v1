<!-- Generated: components/childcareenrollments/ChildcareEnrollmentDetail.vue -->
<template>
  <div v-if="childcareenrollment" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ childcareenrollment.child_id }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/childcareenrollments/${childcareenrollment.id}/edit`)"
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
              <label>Child Id</label>
              <span>{{ childcareenrollment.child_id }}</span>
            </div>

            <div class="detail-field">
              <label>Program Specific Type</label>
              <Tag :value="childcareenrollment.program_specific_type" />
            </div>

            <div class="detail-field">
              <label>Funded Slot Type</label>
              <Tag :value="childcareenrollment.funded_slot_type" />
            </div>

            <div class="detail-field">
              <label>Classroom Id</label>
              <span>{{ childcareenrollment.classroom_id }}</span>
            </div>

            <div class="detail-field">
              <label>Classroom Name</label>
              <span>{{ childcareenrollment.classroom_name }}</span>
            </div>

            <div class="detail-field">
              <label>Primary Teacher</label>
              <span>{{ childcareenrollment.primary_teacher }}</span>
            </div>

            <div class="detail-field">
              <label>Schedule</label>
              <span>{{ childcareenrollment.schedule }}</span>
            </div>

            <div class="detail-field">
              <label>Transportation</label>
              <span>{{ childcareenrollment.transportation }}</span>
            </div>

            <div class="detail-field">
              <label>Authorized Pickups</label>
              <span>{{ childcareenrollment.authorized_pickups }}</span>
            </div>

            <div class="detail-field">
              <label>Special Needs</label>
              <span>{{ childcareenrollment.special_needs }}</span>
            </div>

            <div class="detail-field">
              <label>Allergies</label>
              <span>{{ childcareenrollment.allergies }}</span>
            </div>

            <div class="detail-field">
              <label>Dietary Restrictions</label>
              <span>{{ childcareenrollment.dietary_restrictions }}</span>
            </div>

            <div class="detail-field">
              <label>Health Requirements Met</label>
              <span>{{ childcareenrollment.health_requirements_met }}</span>
            </div>

            <div class="detail-field">
              <label>Consents</label>
              <span>{{ childcareenrollment.consents }}</span>
            </div>

            <div class="detail-field">
              <label>Parent Engagement</label>
              <span>{{ childcareenrollment.parent_engagement }}</span>
            </div>

            <div class="detail-field">
              <label>Child Outcomes</label>
              <span>{{ childcareenrollment.child_outcomes }}</span>
            </div>

            <div class="detail-field">
              <label>Attendance Summary</label>
              <span>{{ childcareenrollment.attendance_summary }}</span>
            </div>

            <div class="detail-field">
              <label>Meals Summary</label>
              <span>{{ childcareenrollment.meals_summary }}</span>
            </div>

            <div class="detail-field">
              <label>Tuition Amount Monthly</label>
              <span>{{ childcareenrollment.tuition_amount_monthly }}</span>
            </div>

            <div class="detail-field">
              <label>Tuition Payment Status</label>
              <Tag :value="childcareenrollment.tuition_payment_status" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ChildcareEnrollmentLifecycleActions
            :childcareenrollment="childcareenrollment"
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
    <p>The requested childcareenrollment could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useChildcareEnrollments } from '../../composables/useChildcareEnrollments';
import type { ChildcareEnrollment } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ChildcareEnrollmentLifecycleActions from './ChildcareEnrollmentLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useChildcareEnrollments();

const childcareenrollment = ref<ChildcareEnrollment | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  childcareenrollment.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this childcareenrollment?')) return;

  await remove(childcareenrollment.value!.id);
  router.push('/childcareenrollments');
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
