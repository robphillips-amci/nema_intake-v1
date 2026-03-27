<!-- Generated: components/assistances/AssistanceDetail.vue -->
<template>
  <div v-if="assistance" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ assistance.assistance_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/assistances/${assistance.id}/edit`)"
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
              <RouterLink :to="`/disaster_events/${assistance.disaster_event_id}`" class="link">
                {{ assistance.disaster_event_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Survivor Household Id</label>
              <RouterLink :to="`/survivor_households/${assistance.survivor_household_id}`" class="link">
                {{ assistance.survivor_household_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Program Id</label>
              <RouterLink :to="`/programs/${assistance.program_id}`" class="link">
                {{ assistance.program_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Eligibility Determination Id</label>
              <RouterLink :to="`/eligibility_determinations/${assistance.eligibility_determination_id}`" class="link">
                {{ assistance.eligibility_determination_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Assistance Number</label>
              <span>{{ assistance.assistance_number }}</span>
            </div>

            <div class="detail-field">
              <label>External Reference</label>
              <span>{{ assistance.external_reference }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="assistance.status" />
            </div>

            <div class="detail-field">
              <label>Assistance Type</label>
              <Tag :value="assistance.assistance_type" />
            </div>

            <div class="detail-field">
              <label>Amount Approved</label>
              <span>{{ assistance.amount_approved }}</span>
            </div>

            <div class="detail-field">
              <label>Amount Received</label>
              <span>{{ assistance.amount_received }}</span>
            </div>

            <div class="detail-field">
              <label>Approval Date</label>
              <span>{{ new Date(assistance.approval_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Received Date</label>
              <span>{{ new Date(assistance.received_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Dob Category</label>
              <Tag :value="assistance.dob_category" />
            </div>

            <div class="detail-field">
              <label>Dob Purpose</label>
              <Tag :value="assistance.dob_purpose" />
            </div>

            <div class="detail-field">
              <label>Is Loan</label>
              <Tag :value="assistance.is_loan ? 'Yes' : 'No'" :severity="assistance.is_loan ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Source</label>
              <Tag :value="assistance.source" />
            </div>

            <div class="detail-field">
              <label>Verified</label>
              <Tag :value="assistance.verified ? 'Yes' : 'No'" :severity="assistance.verified ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Verified By</label>
              <span>{{ assistance.verified_by }}</span>
            </div>

            <div class="detail-field">
              <label>Verified Date</label>
              <span>{{ new Date(assistance.verified_date).toLocaleDateString() }}</span>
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
    <p>The requested assistance could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAssistances } from '../../composables/useAssistances';
import type { Assistance } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useAssistances();

const assistance = ref<Assistance | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  assistance.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this assistance?')) return;

  await remove(assistance.value!.id);
  router.push('/assistances');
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
