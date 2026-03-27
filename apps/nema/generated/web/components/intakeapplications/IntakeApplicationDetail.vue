<!-- Generated: components/intakeapplications/IntakeApplicationDetail.vue -->
<template>
  <div v-if="intakeapplication" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ intakeapplication.application_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/intakeapplications/${intakeapplication.id}/edit`)"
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
              <RouterLink :to="`/disaster_events/${intakeapplication.disaster_event_id}`" class="link">
                {{ intakeapplication.disaster_event_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Survivor Household Id</label>
              <RouterLink :to="`/survivor_households/${intakeapplication.survivor_household_id}`" class="link">
                {{ intakeapplication.survivor_household_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Application Number</label>
              <span>{{ intakeapplication.application_number }}</span>
            </div>

            <div class="detail-field">
              <label>Verification Code</label>
              <span>{{ intakeapplication.verification_code }}</span>
            </div>

            <div class="detail-field">
              <label>Phone Number</label>
              <span>{{ intakeapplication.phone_number }}</span>
            </div>

            <div class="detail-field">
              <label>Current Section</label>
              <Tag :value="intakeapplication.current_section" />
            </div>

            <div class="detail-field">
              <label>Current Step</label>
              <span>{{ intakeapplication.current_step }}</span>
            </div>

            <div class="detail-field">
              <label>Completed Sections</label>
              <span>{{ intakeapplication.completed_sections }}</span>
            </div>

            <div class="detail-field">
              <label>Started At</label>
              <span>{{ new Date(intakeapplication.started_at).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Last Saved At</label>
              <span>{{ new Date(intakeapplication.last_saved_at).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Submitted At</label>
              <span>{{ new Date(intakeapplication.submitted_at).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Submission Ip</label>
              <span>{{ intakeapplication.submission_ip }}</span>
            </div>

            <div class="detail-field">
              <label>Device Type</label>
              <Tag :value="intakeapplication.device_type" />
            </div>

            <div class="detail-field">
              <label>Language Used</label>
              <Tag :value="intakeapplication.language_used" />
            </div>

            <div class="detail-field">
              <label>Assisted By</label>
              <span>{{ intakeapplication.assisted_by }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="intakeapplication.status" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <IntakeApplicationLifecycleActions
            :intakeapplication="intakeapplication"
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
    <p>The requested intakeapplication could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useIntakeApplications } from '../../composables/useIntakeApplications';
import type { IntakeApplication } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import IntakeApplicationLifecycleActions from './IntakeApplicationLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useIntakeApplications();

const intakeapplication = ref<IntakeApplication | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  intakeapplication.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this intakeapplication?')) return;

  await remove(intakeapplication.value!.id);
  router.push('/intakeapplications');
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
