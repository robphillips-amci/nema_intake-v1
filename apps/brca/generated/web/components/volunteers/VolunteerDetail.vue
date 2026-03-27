<!-- Generated: components/volunteers/VolunteerDetail.vue -->
<template>
  <div v-if="volunteer" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ volunteer.volunteer_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/volunteers/${volunteer.id}/edit`)"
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
              <label>Volunteer Number</label>
              <span>{{ volunteer.volunteer_number }}</span>
            </div>

            <div class="detail-field">
              <label>Volunteer Type</label>
              <Tag :value="volunteer.volunteer_type" />
            </div>

            <div class="detail-field">
              <label>Application Date</label>
              <span>{{ new Date(volunteer.application_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Start Date</label>
              <span>{{ new Date(volunteer.start_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>End Date</label>
              <span>{{ new Date(volunteer.end_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="volunteer.status" />
            </div>

            <div class="detail-field">
              <label>Background Check Status</label>
              <Tag :value="volunteer.background_check_status" />
            </div>

            <div class="detail-field">
              <label>Background Check Date</label>
              <span>{{ new Date(volunteer.background_check_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Background Check Expiration</label>
              <span>{{ new Date(volunteer.background_check_expiration).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Skills Interests</label>
              <span>{{ volunteer.skills_interests }}</span>
            </div>

            <div class="detail-field">
              <label>Availability</label>
              <span>{{ volunteer.availability }}</span>
            </div>

            <div class="detail-field">
              <label>Placements</label>
              <span>{{ volunteer.placements }}</span>
            </div>

            <div class="detail-field">
              <label>Training Completed</label>
              <span>{{ volunteer.training_completed }}</span>
            </div>

            <div class="detail-field">
              <label>Required Training Complete</label>
              <Tag :value="volunteer.required_training_complete ? 'Yes' : 'No'" :severity="volunteer.required_training_complete ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Hours Summary</label>
              <span>{{ volunteer.hours_summary }}</span>
            </div>

            <div class="detail-field">
              <label>Stipend Eligible</label>
              <Tag :value="volunteer.stipend_eligible ? 'Yes' : 'No'" :severity="volunteer.stipend_eligible ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Stipend Amount Monthly</label>
              <span>{{ volunteer.stipend_amount_monthly }}</span>
            </div>

            <div class="detail-field">
              <label>Hourly Wage</label>
              <span>{{ volunteer.hourly_wage }}</span>
            </div>

            <div class="detail-field">
              <label>Recognition Awards</label>
              <span>{{ volunteer.recognition_awards }}</span>
            </div>

            <div class="detail-field">
              <label>Exit Reason</label>
              <Tag :value="volunteer.exit_reason" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <VolunteerLifecycleActions
            :volunteer="volunteer"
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
    <p>The requested volunteer could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useVolunteers } from '../../composables/useVolunteers';
import type { Volunteer } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import VolunteerLifecycleActions from './VolunteerLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useVolunteers();

const volunteer = ref<Volunteer | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  volunteer.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this volunteer?')) return;

  await remove(volunteer.value!.id);
  router.push('/volunteers');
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
