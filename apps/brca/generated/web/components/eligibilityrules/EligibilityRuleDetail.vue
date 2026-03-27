<!-- Generated: components/eligibilityrules/EligibilityRuleDetail.vue -->
<template>
  <div v-if="eligibilityrule" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ eligibilityrule.name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/eligibilityrules/${eligibilityrule.id}/edit`)"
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
              <label>Rule Code</label>
              <span>{{ eligibilityrule.rule_code }}</span>
            </div>

            <div class="detail-field">
              <label>Name</label>
              <span>{{ eligibilityrule.name }}</span>
            </div>

            <div class="detail-field">
              <label>Program Id</label>
              <RouterLink :to="`/programs/${eligibilityrule.program_id}`" class="link">
                {{ eligibilityrule.program_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Rule Type</label>
              <Tag :value="eligibilityrule.rule_type" />
            </div>

            <div class="detail-field">
              <label>Applies To</label>
              <Tag :value="eligibilityrule.applies_to" />
            </div>

            <div class="detail-field">
              <label>Field Path</label>
              <span>{{ eligibilityrule.field_path }}</span>
            </div>

            <div class="detail-field">
              <label>Operator</label>
              <Tag :value="eligibilityrule.operator" />
            </div>

            <div class="detail-field">
              <label>Value</label>
              <span>{{ eligibilityrule.value }}</span>
            </div>

            <div class="detail-field">
              <label>Value Min</label>
              <span>{{ eligibilityrule.value_min }}</span>
            </div>

            <div class="detail-field">
              <label>Value Max</label>
              <span>{{ eligibilityrule.value_max }}</span>
            </div>

            <div class="detail-field">
              <label>Values</label>
              <span>{{ eligibilityrule.values }}</span>
            </div>

            <div class="detail-field">
              <label>Rule Logic</label>
              <Tag :value="eligibilityrule.rule_logic" />
            </div>

            <div class="detail-field">
              <label>Failure Message</label>
              <span>{{ eligibilityrule.failure_message }}</span>
            </div>

            <div class="detail-field">
              <label>Success Message</label>
              <span>{{ eligibilityrule.success_message }}</span>
            </div>

            <div class="detail-field">
              <label>Priority Order</label>
              <span>{{ eligibilityrule.priority_order }}</span>
            </div>

            <div class="detail-field">
              <label>Is Active</label>
              <Tag :value="eligibilityrule.is_active ? 'Yes' : 'No'" :severity="eligibilityrule.is_active ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Effective Date</label>
              <span>{{ new Date(eligibilityrule.effective_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Expiration Date</label>
              <span>{{ new Date(eligibilityrule.expiration_date).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>






    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested eligibilityrule could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useEligibilityRules } from '../../composables/useEligibilityRules';
import type { EligibilityRule } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useEligibilityRules();

const eligibilityrule = ref<EligibilityRule | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  eligibilityrule.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this eligibilityrule?')) return;

  await remove(eligibilityrule.value!.id);
  router.push('/eligibilityrules');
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
