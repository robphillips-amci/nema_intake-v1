<!-- Generated: components/eligibilitydeterminations/EligibilityDeterminationDetail.vue -->
<template>
  <div v-if="eligibilitydetermination" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ eligibilitydetermination.determination_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/eligibilitydeterminations/${eligibilitydetermination.id}/edit`)"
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
              <label>Determination Number</label>
              <span>{{ eligibilitydetermination.determination_number }}</span>
            </div>

            <div class="detail-field">
              <label>Household Id</label>
              <RouterLink :to="`/households/${eligibilitydetermination.household_id}`" class="link">
                {{ eligibilitydetermination.household_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Person Id</label>
              <RouterLink :to="`/people/${eligibilitydetermination.person_id}`" class="link">
                {{ eligibilitydetermination.person_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Program Id</label>
              <RouterLink :to="`/programs/${eligibilitydetermination.program_id}`" class="link">
                {{ eligibilitydetermination.program_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Application Id</label>
              <RouterLink :to="`/applications/${eligibilitydetermination.application_id}`" class="link">
                {{ eligibilitydetermination.application_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Determination Date</label>
              <span>{{ new Date(eligibilitydetermination.determination_date).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="eligibilitydetermination.status" />
            </div>

            <div class="detail-field">
              <label>Determination Method</label>
              <Tag :value="eligibilitydetermination.determination_method" />
            </div>

            <div class="detail-field">
              <label>Determined By</label>
              <span>{{ eligibilitydetermination.determined_by }}</span>
            </div>

            <div class="detail-field">
              <label>Rules Passed</label>
              <span>{{ eligibilitydetermination.rules_passed }}</span>
            </div>

            <div class="detail-field">
              <label>Rules Failed</label>
              <span>{{ eligibilitydetermination.rules_failed }}</span>
            </div>

            <div class="detail-field">
              <label>Rules Total</label>
              <span>{{ eligibilitydetermination.rules_total }}</span>
            </div>

            <div class="detail-field">
              <label>Eligibility Reasons</label>
              <span>{{ eligibilitydetermination.eligibility_reasons }}</span>
            </div>

            <div class="detail-field">
              <label>Categorical Basis</label>
              <Tag :value="eligibilitydetermination.categorical_basis" />
            </div>

            <div class="detail-field">
              <label>Income As Fpl Percent</label>
              <span>{{ eligibilitydetermination.income_as_fpl_percent }}</span>
            </div>

            <div class="detail-field">
              <label>Effective Date</label>
              <span>{{ new Date(eligibilitydetermination.effective_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Expiration Date</label>
              <span>{{ new Date(eligibilitydetermination.expiration_date).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <EligibilityDeterminationLifecycleActions
            :eligibilitydetermination="eligibilitydetermination"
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
    <p>The requested eligibilitydetermination could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useEligibilityDeterminations } from '../../composables/useEligibilityDeterminations';
import type { EligibilityDetermination } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import EligibilityDeterminationLifecycleActions from './EligibilityDeterminationLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useEligibilityDeterminations();

const eligibilitydetermination = ref<EligibilityDetermination | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  eligibilitydetermination.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this eligibilitydetermination?')) return;

  await remove(eligibilitydetermination.value!.id);
  router.push('/eligibilitydeterminations');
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
