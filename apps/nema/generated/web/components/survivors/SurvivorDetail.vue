<!-- Generated: components/survivors/SurvivorDetail.vue -->
<template>
  <div v-if="survivor" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ survivor.first_name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/survivors/${survivor.id}/edit`)"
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
              <RouterLink :to="`/disaster_events/${survivor.disaster_event_id}`" class="link">
                {{ survivor.disaster_event_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Survivor Household Id</label>
              <RouterLink :to="`/survivor_households/${survivor.survivor_household_id}`" class="link">
                {{ survivor.survivor_household_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>First Name</label>
              <span>{{ survivor.first_name }}</span>
            </div>

            <div class="detail-field">
              <label>Middle Name</label>
              <span>{{ survivor.middle_name }}</span>
            </div>

            <div class="detail-field">
              <label>Last Name</label>
              <span>{{ survivor.last_name }}</span>
            </div>

            <div class="detail-field">
              <label>Date Of Birth</label>
              <span>{{ new Date(survivor.date_of_birth).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Ssn Last4</label>
              <span>{{ survivor.ssn_last4 }}</span>
            </div>

            <div class="detail-field">
              <label>Has Full Ssn</label>
              <Tag :value="survivor.has_full_ssn ? 'Yes' : 'No'" :severity="survivor.has_full_ssn ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Citizenship Status</label>
              <Tag :value="survivor.citizenship_status" />
            </div>

            <div class="detail-field">
              <label>Phone Primary</label>
              <span>{{ survivor.phone_primary }}</span>
            </div>

            <div class="detail-field">
              <label>Phone Secondary</label>
              <span>{{ survivor.phone_secondary }}</span>
            </div>

            <div class="detail-field">
              <label>Email</label>
              <span>{{ survivor.email }}</span>
            </div>

            <div class="detail-field">
              <label>Preferred Contact</label>
              <Tag :value="survivor.preferred_contact" />
            </div>

            <div class="detail-field">
              <label>Preferred Language</label>
              <Tag :value="survivor.preferred_language" />
            </div>

            <div class="detail-field">
              <label>Other Language</label>
              <span>{{ survivor.other_language }}</span>
            </div>

            <div class="detail-field">
              <label>Is Head Of Household</label>
              <Tag :value="survivor.is_head_of_household ? 'Yes' : 'No'" :severity="survivor.is_head_of_household ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Relationship To Head</label>
              <Tag :value="survivor.relationship_to_head" />
            </div>

            <div class="detail-field">
              <label>Has Disability</label>
              <Tag :value="survivor.has_disability ? 'Yes' : 'No'" :severity="survivor.has_disability ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Requires Accessibility</label>
              <Tag :value="survivor.requires_accessibility ? 'Yes' : 'No'" :severity="survivor.requires_accessibility ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Is Veteran</label>
              <Tag :value="survivor.is_veteran ? 'Yes' : 'No'" :severity="survivor.is_veteran ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Is Active Military</label>
              <Tag :value="survivor.is_active_military ? 'Yes' : 'No'" :severity="survivor.is_active_military ? 'success' : 'secondary'" />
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
    <p>The requested survivor could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useSurvivors } from '../../composables/useSurvivors';
import type { Survivor } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useSurvivors();

const survivor = ref<Survivor | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  survivor.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this survivor?')) return;

  await remove(survivor.value!.id);
  router.push('/survivors');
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
