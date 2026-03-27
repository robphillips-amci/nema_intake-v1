<!-- Generated: components/programs/ProgramDetail.vue -->
<template>
  <div v-if="program" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ program.name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/programs/${program.id}/edit`)"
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
              <label>Program Code</label>
              <span>{{ program.program_code }}</span>
            </div>

            <div class="detail-field">
              <label>Name</label>
              <span>{{ program.name }}</span>
            </div>

            <div class="detail-field">
              <label>Program Type</label>
              <Tag :value="program.program_type" />
            </div>

            <div class="detail-field">
              <label>Category</label>
              <Tag :value="program.category" />
            </div>

            <div class="detail-field">
              <label>Administering Agency</label>
              <span>{{ program.administering_agency }}</span>
            </div>

            <div class="detail-field">
              <label>Is Federal</label>
              <Tag :value="program.is_federal ? 'Yes' : 'No'" :severity="program.is_federal ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Requires Fema Registration</label>
              <Tag :value="program.requires_fema_registration ? 'Yes' : 'No'" :severity="program.requires_fema_registration ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>External Application Url</label>
              <span>{{ program.external_application_url }}</span>
            </div>

            <div class="detail-field">
              <label>Can Apply Internally</label>
              <Tag :value="program.can_apply_internally ? 'Yes' : 'No'" :severity="program.can_apply_internally ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Applies To</label>
              <Tag :value="program.applies_to" />
            </div>

            <div class="detail-field">
              <label>Assistance Type</label>
              <Tag :value="program.assistance_type" />
            </div>

            <div class="detail-field">
              <label>Max Benefit Amount</label>
              <span>{{ program.max_benefit_amount }}</span>
            </div>

            <div class="detail-field">
              <label>Requires Citizenship</label>
              <Tag :value="program.requires_citizenship ? 'Yes' : 'No'" :severity="program.requires_citizenship ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Income Limit Fpl Percent</label>
              <span>{{ program.income_limit_fpl_percent }}</span>
            </div>

            <div class="detail-field">
              <label>Dob Category</label>
              <Tag :value="program.dob_category" />
            </div>

            <div class="detail-field">
              <label>Priority Order</label>
              <span>{{ program.priority_order }}</span>
            </div>

            <div class="detail-field">
              <label>Is Active</label>
              <Tag :value="program.is_active ? 'Yes' : 'No'" :severity="program.is_active ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Status</label>
              <Tag :value="program.status" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <ProgramLifecycleActions
            :program="program"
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
    <p>The requested program could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePrograms } from '../../composables/usePrograms';
import type { Program } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ProgramLifecycleActions from './ProgramLifecycleActions.vue';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading, transition } = usePrograms();

const program = ref<Program | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  program.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this program?')) return;

  await remove(program.value!.id);
  router.push('/programs');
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
