<template>
  <div class="entity-list">
    <!-- Header -->
    <div class="list-header">
      <h2>Manifests</h2>
      <div class="header-actions">
        <Button
          label="Create with AI"
          icon="pi pi-sparkles"
          severity="primary"
        />
        <Button
          label="Create Manually"
          icon="pi pi-plus"
          severity="secondary"
        />
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <Select
        v-model="selectedNamespace"
        :options="namespaceOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="All Namespaces"
        class="namespace-select"
      />

      <InputText
        v-model="searchQuery"
        placeholder="Search by entity name..."
        class="search-input"
      />
    </div>

    <!-- DataTable Card -->
    <Card>
      <template #content>
        <div v-if="loading" class="loading-container">
          <i class="pi pi-spinner pi-spin"></i>
        </div>
        <div v-else-if="error" class="error-message">
          {{ error }}
        </div>
        <DataTable
          v-else
          :value="filteredList"
          :paginator="true"
          :rows="20"
          stripedRows
          removableSort
        >
          <Column field="entity.name" header="Entity Name" sortable>
            <template #body="{ data }">
              <strong>{{ data.entity.name }}</strong>
            </template>
          </Column>

          <Column field="entity.namespace" header="Namespace" sortable />

          <Column field="entity.capabilities" header="Capabilities">
            <template #body="{ data }">
              <div class="capability-tags">
                <Tag
                  v-for="cap in getCapabilityNames(data.entity.capabilities)"
                  :key="cap"
                  :value="cap"
                  severity="info"
                />
              </div>
            </template>
          </Column>

          <Column field="entity.fields" header="Fields" sortable>
            <template #body="{ data }">
              {{ data.entity.fields.length }}
            </template>
          </Column>

          <Column field="updated_at" header="Last Modified" sortable>
            <template #body="{ data }">
              {{ formatDate(data.updated_at) }}
            </template>
          </Column>
        </DataTable>

        <!-- Empty State -->
        <div v-if="!loading && !error && filteredList.length === 0" class="empty-state">
          <i class="pi pi-inbox"></i>
          <p>No manifests found</p>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import { useManifests } from '../composables/useManifests'

const { manifests, filteredManifests, namespaces, loading, error, selectedNamespace, fetchManifests } = useManifests()

const searchQuery = ref('')

const namespaceOptions = computed(() => [
  { label: 'All Namespaces', value: 'all' },
  ...namespaces.value.map(ns => ({ label: ns, value: ns }))
])

const filteredList = computed(() => {
  if (!searchQuery.value) return filteredManifests.value

  const query = searchQuery.value.toLowerCase()
  return filteredManifests.value.filter(m =>
    m.entity.name.toLowerCase().includes(query)
  )
})

function getCapabilityNames(capabilities: any[]): string[] {
  if (!capabilities || !Array.isArray(capabilities)) return []
  return capabilities.map(cap => {
    if (typeof cap === 'string') return cap
    if (typeof cap === 'object' && cap.capability) return cap.capability
    return ''
  }).filter(Boolean)
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString()
}

onMounted(() => {
  fetchManifests()
})
</script>

<style scoped>
.entity-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.filter-bar {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.namespace-select {
  width: 200px;
}

.search-input {
  flex: 1;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 3rem;
  font-size: 2rem;
  color: var(--primary-color);
}

.capability-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  color: var(--text-color-secondary);
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.empty-state p {
  font-size: 1.125rem;
  margin: 0;
}

.error-message {
  padding: 1rem;
  background: var(--red-50);
  color: var(--red-600);
  border-radius: var(--border-radius);
}
</style>
