<!-- Generated: components/projectworksheets/ProjectWorksheetDetail.vue -->
<template>
  <div v-if="projectworksheet" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ projectworksheet.pw_number }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/projectworksheets/${projectworksheet.id}/edit`)"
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
              <label>Pw Number</label>
              <span>{{ projectworksheet.pw_number }}</span>
            </div>

            <div class="detail-field">
              <label>Disaster Number</label>
              <span>{{ projectworksheet.disaster_number }}</span>
            </div>

            <div class="detail-field">
              <label>Fema Pa Id</label>
              <span>{{ projectworksheet.fema_pa_id }}</span>
            </div>

            <div class="detail-field">
              <label>Project Title</label>
              <span>{{ projectworksheet.project_title }}</span>
            </div>

            <div class="detail-field">
              <label>Category</label>
              <Tag :value="projectworksheet.category" />
            </div>

            <div class="detail-field">
              <label>Project Size</label>
              <Tag :value="projectworksheet.project_size" />
            </div>

            <div class="detail-field">
              <label>Estimated Cost</label>
              <span>{{ projectworksheet.estimated_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Actual Cost</label>
              <span>{{ projectworksheet.actual_cost }}</span>
            </div>

            <div class="detail-field">
              <label>Federal Share Percentage</label>
              <span>{{ projectworksheet.federal_share_percentage }}</span>
            </div>

            <div class="detail-field">
              <label>Incident Start Date</label>
              <span>{{ new Date(projectworksheet.incident_start_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Incident End Date</label>
              <span>{{ new Date(projectworksheet.incident_end_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Rpa Submission Deadline</label>
              <span>{{ new Date(projectworksheet.rpa_submission_deadline).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Completion Deadline</label>
              <span>{{ new Date(projectworksheet.completion_deadline).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Work Type</label>
              <Tag :value="projectworksheet.work_type" />
            </div>

            <div class="detail-field">
              <label>Primary Facility Id</label>
              <RouterLink :to="`/primary_facilities/${projectworksheet.primary_facility_id}`" class="link">
                {{ projectworksheet.primary_facility_id }}
              </RouterLink>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ProjectWorksheetLifecycleActions
            :projectworksheet="projectworksheet"
            @transition="handleTransition"
          />
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Assignment</template>
        <template #content>
          <div class="assignment-info">
            <div class="detail-field">
              <label>Assigned To</label>
              <span>{{ projectworksheet.assigned_to || 'Unassigned' }}</span>
            </div>
            <Button
              label="Reassign"
              icon="pi pi-user"
              @click="showAssignmentDialog = true"
            />
          </div>
        </template>
      </Card>

      <ProjectWorksheetAssignmentDialog
        v-model:visible="showAssignmentDialog"
        :projectworksheet-id="projectworksheet.id"
        @assigned="loadData"
      />

      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <ProjectWorksheetAuditViewer :projectworksheet-id="projectworksheet.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested projectworksheet could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useProjectWorksheets } from '../../composables/useProjectWorksheets';
import type { ProjectWorksheet } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ProjectWorksheetLifecycleActions from './ProjectWorksheetLifecycleActions.vue';
import ProjectWorksheetAuditViewer from './ProjectWorksheetAuditViewer.vue';
import ProjectWorksheetAssignmentDialog from './ProjectWorksheetAssignmentDialog.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useProjectWorksheets();

const projectworksheet = ref<ProjectWorksheet | null>(null);
const showAssignmentDialog = ref(false);

const loadData = async () => {
  const id = route.params.id as string;
  projectworksheet.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this projectworksheet?')) return;

  await remove(projectworksheet.value!.id);
  router.push('/projectworksheets');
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
