<!-- Generated: components/applications/ApplicationDetail.vue -->
<template>
  <div v-if="application" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ application.application_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/applications/${application.id}/edit`)"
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
              <label>Application Number</label>
              <span>{{ application.application_number }}</span>
            </div>

            <div class="detail-field">
              <label>Application Date</label>
              <span>{{ new Date(application.application_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Application Method</label>
              <Tag :value="application.application_method" />
            </div>

            <div class="detail-field">
              <label>Programs Requested</label>
              <span>{{ application.programs_requested }}</span>
            </div>

            <div class="detail-field">
              <label>Priority Score</label>
              <span>{{ application.priority_score }}</span>
            </div>

            <div class="detail-field">
              <label>Homeless Points</label>
              <span>{{ application.homeless_points }}</span>
            </div>

            <div class="detail-field">
              <label>Foster Child Points</label>
              <span>{{ application.foster_child_points }}</span>
            </div>

            <div class="detail-field">
              <label>Working Parent Points</label>
              <span>{{ application.working_parent_points }}</span>
            </div>

            <div class="detail-field">
              <label>Over Income Points</label>
              <span>{{ application.over_income_points }}</span>
            </div>

            <div class="detail-field">
              <label>Referral Source</label>
              <span>{{ application.referral_source }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="application.status" />
            </div>

            <div class="detail-field">
              <label>Submission Complete</label>
              <Tag :value="application.submission_complete ? 'Yes' : 'No'" :severity="application.submission_complete ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Reviewed By</label>
              <span>{{ application.reviewed_by }}</span>
            </div>

            <div class="detail-field">
              <label>Reviewed Date</label>
              <span>{{ new Date(application.reviewed_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Determination Date</label>
              <span>{{ new Date(application.determination_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Determination Letter Sent</label>
              <Tag :value="application.determination_letter_sent ? 'Yes' : 'No'" :severity="application.determination_letter_sent ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Determination Letter Sent Date</label>
              <span>{{ new Date(application.determination_letter_sent_date).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ApplicationLifecycleActions
            :application="application"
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
    <p>The requested application could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useApplications } from '../../composables/useApplications';
import type { Application } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ApplicationLifecycleActions from './ApplicationLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useApplications();

const application = ref<Application | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  application.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this application?')) return;

  await remove(application.value!.id);
  router.push('/applications');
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
