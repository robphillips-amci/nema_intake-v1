<!-- Generated: components/policies/PolicyDetail.vue -->
<template>
  <div v-if="policy" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ policy.policy_name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/policies/${policy.id}/edit`)"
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
              <label>Policy Type</label>
              <Tag :value="policy.policy_type" />
            </div>

            <div class="detail-field">
              <label>Policy Name</label>
              <span>{{ policy.policy_name }}</span>
            </div>

            <div class="detail-field">
              <label>Effective Date</label>
              <span>{{ new Date(policy.effective_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Policy Document</label>
              <span>{{ policy.policy_document }}</span>
            </div>

            <div class="detail-field">
              <label>Overtime Trigger Daily</label>
              <span>{{ policy.overtime_trigger_daily }}</span>
            </div>

            <div class="detail-field">
              <label>Overtime Trigger Weekly</label>
              <span>{{ policy.overtime_trigger_weekly }}</span>
            </div>

            <div class="detail-field">
              <label>Micropurchase Threshold</label>
              <span>{{ policy.micropurchase_threshold }}</span>
            </div>

            <div class="detail-field">
              <label>Simplified Acquisition Threshold</label>
              <span>{{ policy.simplified_acquisition_threshold }}</span>
            </div>

            <div class="detail-field">
              <label>Has Contingency Clause</label>
              <Tag :value="policy.has_contingency_clause ? 'Yes' : 'No'" :severity="policy.has_contingency_clause ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Uniformly Applied</label>
              <Tag :value="policy.uniformly_applied ? 'Yes' : 'No'" :severity="policy.uniformly_applied ? 'success' : 'secondary'" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <PolicyLifecycleActions
            :policy="policy"
            @transition="handleTransition"
          />
        </template>
      </Card>



      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <PolicyAuditViewer :policy-id="policy.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested policy could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePolicys } from '../../composables/usePolicys';
import type { Policy } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import PolicyLifecycleActions from './PolicyLifecycleActions.vue';
import PolicyAuditViewer from './PolicyAuditViewer.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = usePolicys();

const policy = ref<Policy | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  policy.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this policy?')) return;

  await remove(policy.value!.id);
  router.push('/policies');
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
