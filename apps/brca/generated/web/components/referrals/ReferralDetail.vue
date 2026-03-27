<!-- Generated: components/referrals/ReferralDetail.vue -->
<template>
  <div v-if="referral" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ referral.referral_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/referrals/${referral.id}/edit`)"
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
              <label>Referral Number</label>
              <span>{{ referral.referral_number }}</span>
            </div>

            <div class="detail-field">
              <label>Referral Date</label>
              <span>{{ new Date(referral.referral_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Referred To Organization</label>
              <span>{{ referral.referred_to_organization }}</span>
            </div>

            <div class="detail-field">
              <label>Organization Contact Name</label>
              <span>{{ referral.organization_contact_name }}</span>
            </div>

            <div class="detail-field">
              <label>Organization Phone</label>
              <span>{{ referral.organization_phone }}</span>
            </div>

            <div class="detail-field">
              <label>Organization Email</label>
              <span>{{ referral.organization_email }}</span>
            </div>

            <div class="detail-field">
              <label>Service Needed</label>
              <span>{{ referral.service_needed }}</span>
            </div>

            <div class="detail-field">
              <label>Service Category</label>
              <Tag :value="referral.service_category" />
            </div>

            <div class="detail-field">
              <label>Urgency</label>
              <Tag :value="referral.urgency" />
            </div>

            <div class="detail-field">
              <label>Referral Method</label>
              <Tag :value="referral.referral_method" />
            </div>

            <div class="detail-field">
              <label>Consent Obtained</label>
              <Tag :value="referral.consent_obtained ? 'Yes' : 'No'" :severity="referral.consent_obtained ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Consent Date</label>
              <span>{{ new Date(referral.consent_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="referral.status" />
            </div>

            <div class="detail-field">
              <label>Family Followed Up</label>
              <Tag :value="referral.family_followed_up ? 'Yes' : 'No'" :severity="referral.family_followed_up ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Appointment Date</label>
              <span>{{ new Date(referral.appointment_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Services Received</label>
              <Tag :value="referral.services_received ? 'Yes' : 'No'" :severity="referral.services_received ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Follow Up Date</label>
              <span>{{ new Date(referral.follow_up_date).toLocaleDateString() }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ReferralLifecycleActions
            :referral="referral"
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
    <p>The requested referral could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useReferrals } from '../../composables/useReferrals';
import type { Referral } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ReferralLifecycleActions from './ReferralLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useReferrals();

const referral = ref<Referral | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  referral.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this referral?')) return;

  await remove(referral.value!.id);
  router.push('/referrals');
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
