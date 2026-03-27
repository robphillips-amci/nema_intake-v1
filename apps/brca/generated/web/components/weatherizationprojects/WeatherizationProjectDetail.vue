<!-- Generated: components/weatherizationprojects/WeatherizationProjectDetail.vue -->
<template>
  <div v-if="weatherizationproject" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ weatherizationproject.project_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/weatherizationprojects/${weatherizationproject.id}/edit`)"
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
              <label>Project Number</label>
              <span>{{ weatherizationproject.project_number }}</span>
            </div>

            <div class="detail-field">
              <label>Property Address</label>
              <span>{{ weatherizationproject.property_address }}</span>
            </div>

            <div class="detail-field">
              <label>Property Type</label>
              <Tag :value="weatherizationproject.property_type" />
            </div>

            <div class="detail-field">
              <label>Homeowner Name</label>
              <span>{{ weatherizationproject.homeowner_name }}</span>
            </div>

            <div class="detail-field">
              <label>Ownership Verified</label>
              <Tag :value="weatherizationproject.ownership_verified ? 'Yes' : 'No'" :severity="weatherizationproject.ownership_verified ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Year Built</label>
              <span>{{ weatherizationproject.year_built }}</span>
            </div>

            <div class="detail-field">
              <label>Square Footage</label>
              <span>{{ weatherizationproject.square_footage }}</span>
            </div>

            <div class="detail-field">
              <label>Heating Fuel</label>
              <Tag :value="weatherizationproject.heating_fuel" />
            </div>

            <div class="detail-field">
              <label>Application Date</label>
              <span>{{ new Date(weatherizationproject.application_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Audit Scheduled Date</label>
              <span>{{ new Date(weatherizationproject.audit_scheduled_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Audit Completed Date</label>
              <span>{{ new Date(weatherizationproject.audit_completed_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Auditor Name</label>
              <span>{{ weatherizationproject.auditor_name }}</span>
            </div>

            <div class="detail-field">
              <label>Blower Door Pre Cfm</label>
              <span>{{ weatherizationproject.blower_door_pre_cfm }}</span>
            </div>

            <div class="detail-field">
              <label>Blower Door Post Cfm</label>
              <span>{{ weatherizationproject.blower_door_post_cfm }}</span>
            </div>

            <div class="detail-field">
              <label>Estimated Energy Savings Kwh</label>
              <span>{{ weatherizationproject.estimated_energy_savings_kwh }}</span>
            </div>

            <div class="detail-field">
              <label>Estimated Energy Savings Therms</label>
              <span>{{ weatherizationproject.estimated_energy_savings_therms }}</span>
            </div>

            <div class="detail-field">
              <label>Estimated Cost Savings Annual</label>
              <span>{{ weatherizationproject.estimated_cost_savings_annual }}</span>
            </div>

            <div class="detail-field">
              <label>Measures</label>
              <span>{{ weatherizationproject.measures }}</span>
            </div>

            <div class="detail-field">
              <label>Total Estimated Cost</label>
              <span>{{ weatherizationproject.total_estimated_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Total Actual Cost</label>
              <span>{{ weatherizationproject.total_actual_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Safety Issues</label>
              <span>{{ weatherizationproject.safety_issues }}</span>
            </div>

            <div class="detail-field">
              <label>Contractor Id</label>
              <span>{{ weatherizationproject.contractor_id }}</span>
            </div>

            <div class="detail-field">
              <label>Contractor Name</label>
              <span>{{ weatherizationproject.contractor_name }}</span>
            </div>

            <div class="detail-field">
              <label>Work Order Issued Date</label>
              <span>{{ new Date(weatherizationproject.work_order_issued_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Work Start Date</label>
              <span>{{ new Date(weatherizationproject.work_start_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Work Completion Date</label>
              <span>{{ new Date(weatherizationproject.work_completion_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Homeowner Signed Completion</label>
              <Tag :value="weatherizationproject.homeowner_signed_completion ? 'Yes' : 'No'" :severity="weatherizationproject.homeowner_signed_completion ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Qc Inspector Name</label>
              <span>{{ weatherizationproject.qc_inspector_name }}</span>
            </div>

            <div class="detail-field">
              <label>Qc Inspection Date</label>
              <span>{{ new Date(weatherizationproject.qc_inspection_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Qc Passed</label>
              <Tag :value="weatherizationproject.qc_passed ? 'Yes' : 'No'" :severity="weatherizationproject.qc_passed ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Qc Issues Resolved</label>
              <Tag :value="weatherizationproject.qc_issues_resolved ? 'Yes' : 'No'" :severity="weatherizationproject.qc_issues_resolved ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Payment Status</label>
              <Tag :value="weatherizationproject.payment_status" />
            </div>

            <div class="detail-field">
              <label>Invoice Amount</label>
              <span>{{ weatherizationproject.invoice_amount }}</span>
            </div>

            <div class="detail-field">
              <label>Invoice Date</label>
              <span>{{ new Date(weatherizationproject.invoice_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Payment Date</label>
              <span>{{ new Date(weatherizationproject.payment_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Funding Source</label>
              <Tag :value="weatherizationproject.funding_source" />
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="weatherizationproject.status" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <WeatherizationProjectLifecycleActions
            :weatherizationproject="weatherizationproject"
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
    <p>The requested weatherizationproject could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useWeatherizationProjects } from '../../composables/useWeatherizationProjects';
import type { WeatherizationProject } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import WeatherizationProjectLifecycleActions from './WeatherizationProjectLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useWeatherizationProjects();

const weatherizationproject = ref<WeatherizationProject | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  weatherizationproject.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this weatherizationproject?')) return;

  await remove(weatherizationproject.value!.id);
  router.push('/weatherizationprojects');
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
