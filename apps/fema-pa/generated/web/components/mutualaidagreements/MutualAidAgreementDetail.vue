<!-- Generated: components/mutualaidagreements/MutualAidAgreementDetail.vue -->
<template>
  <div v-if="mutualaidagreement" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ mutualaidagreement.agreement_name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/mutualaidagreements/${mutualaidagreement.id}/edit`)"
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
              <label>Agreement Type</label>
              <Tag :value="mutualaidagreement.agreement_type" />
            </div>

            <div class="detail-field">
              <label>Agreement Name</label>
              <span>{{ mutualaidagreement.agreement_name }}</span>
            </div>

            <div class="detail-field">
              <label>Parties</label>
              <span>{{ mutualaidagreement.parties }}</span>
            </div>

            <div class="detail-field">
              <label>Effective Date</label>
              <span>{{ new Date(mutualaidagreement.effective_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Expiration Date</label>
              <span>{{ new Date(mutualaidagreement.expiration_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Agreement Document</label>
              <span>{{ mutualaidagreement.agreement_document }}</span>
            </div>

            <div class="detail-field">
              <label>Resource Types Covered</label>
              <span>{{ mutualaidagreement.resource_types_covered }}</span>
            </div>

            <div class="detail-field">
              <label>Primary Contact Name</label>
              <span>{{ mutualaidagreement.primary_contact_name }}</span>
            </div>

            <div class="detail-field">
              <label>Primary Contact Email</label>
              <span>{{ mutualaidagreement.primary_contact_email }}</span>
            </div>

            <div class="detail-field">
              <label>Primary Contact Phone</label>
              <span>{{ mutualaidagreement.primary_contact_phone }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <MutualAidAgreementLifecycleActions
            :mutualaidagreement="mutualaidagreement"
            @transition="handleTransition"
          />
        </template>
      </Card>



      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <MutualAidAgreementAuditViewer :mutualaidagreement-id="mutualaidagreement.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested mutualaidagreement could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useMutualAidAgreements } from '../../composables/useMutualAidAgreements';
import type { MutualAidAgreement } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import MutualAidAgreementLifecycleActions from './MutualAidAgreementLifecycleActions.vue';
import MutualAidAgreementAuditViewer from './MutualAidAgreementAuditViewer.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useMutualAidAgreements();

const mutualaidagreement = ref<MutualAidAgreement | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  mutualaidagreement.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this mutualaidagreement?')) return;

  await remove(mutualaidagreement.value!.id);
  router.push('/mutualaidagreements');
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
