<!-- Generated: components/costlineitems/CostLineItemDetail.vue -->
<template>
  <div v-if="costlineitem" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ costlineitem.description }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/costlineitems/${costlineitem.id}/edit`)"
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
              <label>Project Worksheet Id</label>
              <RouterLink :to="`/project_worksheets/${costlineitem.project_worksheet_id}`" class="link">
                {{ costlineitem.project_worksheet_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Cost Type</label>
              <Tag :value="costlineitem.cost_type" />
            </div>

            <div class="detail-field">
              <label>Description</label>
              <span>{{ costlineitem.description }}</span>
            </div>

            <div class="detail-field">
              <label>Quantity</label>
              <span>{{ costlineitem.quantity }}</span>
            </div>

            <div class="detail-field">
              <label>Unit</label>
              <span>{{ costlineitem.unit }}</span>
            </div>

            <div class="detail-field">
              <label>Unit Cost</label>
              <span>{{ costlineitem.unit_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Total Cost</label>
              <span>{{ costlineitem.total_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Personnel Id</label>
              <RouterLink :to="`/personnel/${costlineitem.personnel_id}`" class="link">
                {{ costlineitem.personnel_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Equipment Id</label>
              <RouterLink :to="`/equipment/${costlineitem.equipment_id}`" class="link">
                {{ costlineitem.equipment_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Date Of Work</label>
              <span>{{ new Date(costlineitem.date_of_work).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>





      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <CostLineItemAuditViewer :costlineitem-id="costlineitem.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested costlineitem could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useCostLineItems } from '../../composables/useCostLineItems';
import type { CostLineItem } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import CostLineItemAuditViewer from './CostLineItemAuditViewer.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useCostLineItems();

const costlineitem = ref<CostLineItem | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  costlineitem.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this costlineitem?')) return;

  await remove(costlineitem.value!.id);
  router.push('/costlineitems');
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
