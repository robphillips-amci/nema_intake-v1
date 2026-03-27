<!-- Generated: components/enrollments/EnrollmentDetail.vue -->
<template>
  <div v-if="enrollment" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ enrollment.enrollment_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/enrollments/${enrollment.id}/edit`)"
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
              <label>Enrollment Number</label>
              <span>{{ enrollment.enrollment_number }}</span>
            </div>

            <div class="detail-field">
              <label>Program Type</label>
              <Tag :value="enrollment.program_type" />
            </div>

            <div class="detail-field">
              <label>Program Year</label>
              <span>{{ enrollment.program_year }}</span>
            </div>

            <div class="detail-field">
              <label>Funding Source</label>
              <Tag :value="enrollment.funding_source" />
            </div>

            <div class="detail-field">
              <label>Start Date</label>
              <span>{{ new Date(enrollment.start_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>End Date</label>
              <span>{{ new Date(enrollment.end_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Planned End Date</label>
              <span>{{ new Date(enrollment.planned_end_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="enrollment.status" />
            </div>

            <div class="detail-field">
              <label>Waitlist Date</label>
              <span>{{ new Date(enrollment.waitlist_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Waitlist Rank</label>
              <span>{{ enrollment.waitlist_rank }}</span>
            </div>

            <div class="detail-field">
              <label>Exit Reason</label>
              <Tag :value="enrollment.exit_reason" />
            </div>

            <div class="detail-field">
              <label>Milestones</label>
              <span>{{ enrollment.milestones }}</span>
            </div>

            <div class="detail-field">
              <label>Recertification Due Date</label>
              <span>{{ new Date(enrollment.recertification_due_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Recertification Status</label>
              <Tag :value="enrollment.recertification_status" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <EnrollmentLifecycleActions
            :enrollment="enrollment"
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
    <p>The requested enrollment could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useEnrollments } from '../../composables/useEnrollments';
import type { Enrollment } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import EnrollmentLifecycleActions from './EnrollmentLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useEnrollments();

const enrollment = ref<Enrollment | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  enrollment.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this enrollment?')) return;

  await remove(enrollment.value!.id);
  router.push('/enrollments');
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
