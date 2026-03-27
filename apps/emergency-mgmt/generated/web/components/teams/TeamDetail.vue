<!-- Generated: components/teams/TeamDetail.vue -->
<template>
  <div v-if="team" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ team.name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/teams/${team.id}/edit`)"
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
              <label>Name</label>
              <span>{{ team.name }}</span>
            </div>

            <div class="detail-field">
              <label>Type</label>
              <Tag :value="team.type" />
            </div>

            <div class="detail-field">
              <label>Leader Ref</label>
              <RouterLink :to="`/entities/${team.leader_ref}`" class="link">
                {{ team.leader_ref }}
              </RouterLink>
            </div>

            <div class="detail-field">
              <label>Member Count</label>
              <span>{{ team.member_count }}</span>
            </div>

            <div class="detail-field">
              <label>Location Ref</label>
              <RouterLink :to="`/entities/${team.location_ref}`" class="link">
                {{ team.location_ref }}
              </RouterLink>
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <TeamLifecycleActions
            :team="team"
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
              <span>{{ team.assigned_to || 'Unassigned' }}</span>
            </div>
            <Button
              label="Reassign"
              icon="pi pi-user"
              @click="showAssignmentDialog = true"
            />
          </div>
        </template>
      </Card>

      <TeamAssignmentDialog
        v-model:visible="showAssignmentDialog"
        :team-id="team.id"
        @assigned="loadData"
      />

      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <TeamAuditViewer :team-id="team.id" />
        </template>
      </Card>
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested team could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useTeams } from '../../composables/useTeams';
import type { Team } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import TeamLifecycleActions from './TeamLifecycleActions.vue';
import TeamAuditViewer from './TeamAuditViewer.vue';
import TeamAssignmentDialog from './TeamAssignmentDialog.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = useTeams();

const team = ref<Team | null>(null);
const showAssignmentDialog = ref(false);

const loadData = async () => {
  const id = route.params.id as string;
  team.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this team?')) return;

  await remove(team.value!.id);
  router.push('/teams');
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
