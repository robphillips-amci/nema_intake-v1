<!-- Generated: components/personnel/PersonnelDetail.vue -->
<template>
  <div v-if="personnel" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ personnel.employee_id }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/personnel/${personnel.id}/edit`)"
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
              <label>Employee Id</label>
              <span>{{ personnel.employee_id }}</span>
            </div>

            <div class="detail-field">
              <label>Full Name</label>
              <span>{{ personnel.full_name }}</span>
            </div>

            <div class="detail-field">
              <label>Job Title</label>
              <span>{{ personnel.job_title }}</span>
            </div>

            <div class="detail-field">
              <label>Department</label>
              <span>{{ personnel.department }}</span>
            </div>

            <div class="detail-field">
              <label>Hourly Rate</label>
              <span>{{ personnel.hourly_rate }}</span>
            </div>

            <div class="detail-field">
              <label>Salary Annual</label>
              <span>{{ personnel.salary_annual }}</span>
            </div>

            <div class="detail-field">
              <label>Budget Status</label>
              <Tag :value="personnel.budget_status" />
            </div>

            <div class="detail-field">
              <label>Employment Type</label>
              <Tag :value="personnel.employment_type" />
            </div>

            <div class="detail-field">
              <label>Fringe Rate Regular</label>
              <span>{{ personnel.fringe_rate_regular }}</span>
            </div>

            <div class="detail-field">
              <label>Fringe Rate Overtime</label>
              <span>{{ personnel.fringe_rate_overtime }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <PersonnelLifecycleActions
            :personnel="personnel"
            @transition="handleTransition"
          />
        </template>
      </Card>



      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <PersonnelAuditViewer :personnel-id="personnel.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested personnel could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePersonnels } from '../../composables/usePersonnels';
import type { Personnel } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import PersonnelLifecycleActions from './PersonnelLifecycleActions.vue';
import PersonnelAuditViewer from './PersonnelAuditViewer.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = usePersonnels();

const personnel = ref<Personnel | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  personnel.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this personnel?')) return;

  await remove(personnel.value!.id);
  router.push('/personnel');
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
