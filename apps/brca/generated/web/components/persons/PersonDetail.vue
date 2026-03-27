<!-- Generated: components/persons/PersonDetail.vue -->
<template>
  <div v-if="person" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ person.first_name }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/persons/${person.id}/edit`)"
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
              <label>First Name</label>
              <span>{{ person.first_name }}</span>
            </div>

            <div class="detail-field">
              <label>Middle Name</label>
              <span>{{ person.middle_name }}</span>
            </div>

            <div class="detail-field">
              <label>Last Name</label>
              <span>{{ person.last_name }}</span>
            </div>

            <div class="detail-field">
              <label>Suffix</label>
              <span>{{ person.suffix }}</span>
            </div>

            <div class="detail-field">
              <label>Date Of Birth</label>
              <span>{{ new Date(person.date_of_birth).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Age</label>
              <span>{{ person.age }}</span>
            </div>

            <div class="detail-field">
              <label>Ssn</label>
              <span>{{ person.ssn }}</span>
            </div>

            <div class="detail-field">
              <label>Gender</label>
              <Tag :value="person.gender" />
            </div>

            <div class="detail-field">
              <label>Race</label>
              <span>{{ person.race }}</span>
            </div>

            <div class="detail-field">
              <label>Ethnicity</label>
              <Tag :value="person.ethnicity" />
            </div>

            <div class="detail-field">
              <label>Relationship To Head</label>
              <Tag :value="person.relationship_to_head" />
            </div>

            <div class="detail-field">
              <label>Roles</label>
              <span>{{ person.roles }}</span>
            </div>

            <div class="detail-field">
              <label>Primary Language</label>
              <Tag :value="person.primary_language" />
            </div>

            <div class="detail-field">
              <label>Disabled</label>
              <Tag :value="person.disabled ? 'Yes' : 'No'" :severity="person.disabled ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Disability Type</label>
              <span>{{ person.disability_type }}</span>
            </div>

            <div class="detail-field">
              <label>Foster Child</label>
              <Tag :value="person.foster_child ? 'Yes' : 'No'" :severity="person.foster_child ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Homeless</label>
              <Tag :value="person.homeless ? 'Yes' : 'No'" :severity="person.homeless ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Veteran</label>
              <Tag :value="person.veteran ? 'Yes' : 'No'" :severity="person.veteran ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Email</label>
              <span>{{ person.email }}</span>
            </div>

            <div class="detail-field">
              <label>Phone</label>
              <span>{{ person.phone }}</span>
            </div>

            <div class="detail-field">
              <label>Emergency Contact Name</label>
              <span>{{ person.emergency_contact_name }}</span>
            </div>

            <div class="detail-field">
              <label>Emergency Contact Phone</label>
              <span>{{ person.emergency_contact_phone }}</span>
            </div>

            <div class="detail-field">
              <label>Emergency Contact Relationship</label>
              <span>{{ person.emergency_contact_relationship }}</span>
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
    <p>The requested person could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePersons } from '../../composables/usePersons';
import type { Person } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = usePersons();

const person = ref<Person | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  person.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this person?')) return;

  await remove(person.value!.id);
  router.push('/persons');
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
