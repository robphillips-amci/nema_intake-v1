<!-- Generated: components/familycases/FamilyCaseDetail.vue -->
<template>
  <div v-if="familycase" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ familycase.case_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/familycases/${familycase.id}/edit`)"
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
              <label>Case Number</label>
              <span>{{ familycase.case_number }}</span>
            </div>

            <div class="detail-field">
              <label>Case Type</label>
              <Tag :value="familycase.case_type" />
            </div>

            <div class="detail-field">
              <label>Open Date</label>
              <span>{{ new Date(familycase.open_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Close Date</label>
              <span>{{ new Date(familycase.close_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="familycase.status" />
            </div>

            <div class="detail-field">
              <label>Presenting Needs</label>
              <span>{{ familycase.presenting_needs }}</span>
            </div>

            <div class="detail-field">
              <label>Initial Assessment Date</label>
              <span>{{ new Date(familycase.initial_assessment_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Barriers</label>
              <span>{{ familycase.barriers }}</span>
            </div>

            <div class="detail-field">
              <label>Goals</label>
              <span>{{ familycase.goals }}</span>
            </div>

            <div class="detail-field">
              <label>Baseline Snapshot</label>
              <span>{{ familycase.baseline_snapshot }}</span>
            </div>

            <div class="detail-field">
              <label>Outcomes Achieved</label>
              <span>{{ familycase.outcomes_achieved }}</span>
            </div>

            <div class="detail-field">
              <label>Last Contact Date</label>
              <span>{{ new Date(familycase.last_contact_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Contact Frequency</label>
              <Tag :value="familycase.contact_frequency" />
            </div>

            <div class="detail-field">
              <label>Next Scheduled Contact</label>
              <span>{{ new Date(familycase.next_scheduled_contact).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Closure Reason</label>
              <Tag :value="familycase.closure_reason" />
            </div>

            <div class="detail-field">
              <label>Follow Up Date</label>
              <span>{{ new Date(familycase.follow_up_date).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <FamilyCaseLifecycleActions
            :familycase="familycase"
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
    <p>The requested familycase could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useFamilyCases } from '../../composables/useFamilyCases';
import type { FamilyCase } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import FamilyCaseLifecycleActions from './FamilyCaseLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useFamilyCases();

const familycase = ref<FamilyCase | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  familycase.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this familycase?')) return;

  await remove(familycase.value!.id);
  router.push('/familycases');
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
