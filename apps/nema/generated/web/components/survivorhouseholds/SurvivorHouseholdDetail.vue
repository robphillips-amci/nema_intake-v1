<!-- Generated: components/survivorhouseholds/SurvivorHouseholdDetail.vue -->
<template>
  <div v-if="survivorhousehold" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ survivorhousehold.household_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/survivorhouseholds/${survivorhousehold.id}/edit`)"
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
              <RouterLink :to="`/disaster_events/${survivorhousehold.disaster_event_id}`" class="link">
                {{ survivorhousehold.disaster_event_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Household Number</label>
              <span>{{ survivorhousehold.household_number }}</span>
            </div>

            <div class="detail-field">
              <label>Head Survivor Id</label>
              <RouterLink :to="`/head_survivors/${survivorhousehold.head_survivor_id}`" class="link">
                {{ survivorhousehold.head_survivor_id }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Household Size</label>
              <span>{{ survivorhousehold.household_size }}</span>
            </div>

            <div class="detail-field">
              <label>Damaged Address County</label>
              <span>{{ survivorhousehold.damaged_address_county }}</span>
            </div>

            <div class="detail-field">
              <label>Damaged Address State</label>
              <span>{{ survivorhousehold.damaged_address_state }}</span>
            </div>

            <div class="detail-field">
              <label>Damaged Address Zip</label>
              <span>{{ survivorhousehold.damaged_address_zip }}</span>
            </div>

            <div class="detail-field">
              <label>Is Displaced</label>
              <Tag :value="survivorhousehold.is_displaced ? 'Yes' : 'No'" :severity="survivorhousehold.is_displaced ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Owns Or Rents</label>
              <Tag :value="survivorhousehold.owns_or_rents" />
            </div>

            <div class="detail-field">
              <label>Damage Level</label>
              <Tag :value="survivorhousehold.damage_level" />
            </div>

            <div class="detail-field">
              <label>Home Habitable</label>
              <Tag :value="survivorhousehold.home_habitable ? 'Yes' : 'No'" :severity="survivorhousehold.home_habitable ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Water Damage Height</label>
              <Tag :value="survivorhousehold.water_damage_height" />
            </div>

            <div class="detail-field">
              <label>Pre Disaster Annual Income</label>
              <span>{{ survivorhousehold.pre_disaster_annual_income }}</span>
            </div>

            <div class="detail-field">
              <label>Current Annual Income</label>
              <span>{{ survivorhousehold.current_annual_income }}</span>
            </div>

            <div class="detail-field">
              <label>Income Verified</label>
              <Tag :value="survivorhousehold.income_verified ? 'Yes' : 'No'" :severity="survivorhousehold.income_verified ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Receives Snap</label>
              <Tag :value="survivorhousehold.receives_snap ? 'Yes' : 'No'" :severity="survivorhousehold.receives_snap ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Receives Tanf</label>
              <Tag :value="survivorhousehold.receives_tanf ? 'Yes' : 'No'" :severity="survivorhousehold.receives_tanf ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Receives Ssi</label>
              <Tag :value="survivorhousehold.receives_ssi ? 'Yes' : 'No'" :severity="survivorhousehold.receives_ssi ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Has Homeowners Insurance</label>
              <Tag :value="survivorhousehold.has_homeowners_insurance ? 'Yes' : 'No'" :severity="survivorhousehold.has_homeowners_insurance ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Has Flood Insurance</label>
              <Tag :value="survivorhousehold.has_flood_insurance ? 'Yes' : 'No'" :severity="survivorhousehold.has_flood_insurance ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Has Renters Insurance</label>
              <Tag :value="survivorhousehold.has_renters_insurance ? 'Yes' : 'No'" :severity="survivorhousehold.has_renters_insurance ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Insurance Claim Filed</label>
              <Tag :value="survivorhousehold.insurance_claim_filed ? 'Yes' : 'No'" :severity="survivorhousehold.insurance_claim_filed ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Insurance Settlement Amount</label>
              <span>{{ survivorhousehold.insurance_settlement_amount }}</span>
            </div>

            <div class="detail-field">
              <label>Insurance Claim Status</label>
              <Tag :value="survivorhousehold.insurance_claim_status" />
            </div>

            <div class="detail-field">
              <label>Personal Property Damaged</label>
              <Tag :value="survivorhousehold.personal_property_damaged ? 'Yes' : 'No'" :severity="survivorhousehold.personal_property_damaged ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Vehicle Damaged</label>
              <Tag :value="survivorhousehold.vehicle_damaged ? 'Yes' : 'No'" :severity="survivorhousehold.vehicle_damaged ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Has Disaster Related Death</label>
              <Tag :value="survivorhousehold.has_disaster_related_death ? 'Yes' : 'No'" :severity="survivorhousehold.has_disaster_related_death ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Needs Temporary Housing</label>
              <Tag :value="survivorhousehold.needs_temporary_housing ? 'Yes' : 'No'" :severity="survivorhousehold.needs_temporary_housing ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Needs Home Repair</label>
              <Tag :value="survivorhousehold.needs_home_repair ? 'Yes' : 'No'" :severity="survivorhousehold.needs_home_repair ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Has Medical Needs</label>
              <Tag :value="survivorhousehold.has_medical_needs ? 'Yes' : 'No'" :severity="survivorhousehold.has_medical_needs ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Has Childcare Needs</label>
              <Tag :value="survivorhousehold.has_childcare_needs ? 'Yes' : 'No'" :severity="survivorhousehold.has_childcare_needs ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Employment Impacted</label>
              <Tag :value="survivorhousehold.employment_impacted ? 'Yes' : 'No'" :severity="survivorhousehold.employment_impacted ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Consent Share Information</label>
              <Tag :value="survivorhousehold.consent_share_information ? 'Yes' : 'No'" :severity="survivorhousehold.consent_share_information ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Consent Date</label>
              <span>{{ new Date(survivorhousehold.consent_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="survivorhousehold.status" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <SurvivorHouseholdLifecycleActions
            :survivorhousehold="survivorhousehold"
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
    <p>The requested survivorhousehold could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useSurvivorHouseholds } from '../../composables/useSurvivorHouseholds';
import type { SurvivorHousehold } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import SurvivorHouseholdLifecycleActions from './SurvivorHouseholdLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useSurvivorHouseholds();

const survivorhousehold = ref<SurvivorHousehold | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  survivorhousehold.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this survivorhousehold?')) return;

  await remove(survivorhousehold.value!.id);
  router.push('/survivorhouseholds');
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
