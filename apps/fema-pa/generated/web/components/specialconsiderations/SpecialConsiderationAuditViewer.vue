<!-- Generated: components/specialconsiderations/SpecialConsiderationAuditViewer.vue -->
<template>
  <div class="audit-viewer">
    <DataTable
      :value="auditLog"
      :loading="loading"
      stripedRows
      paginator
      :rows="10"
    >
      <Column field="timestamp" header="Timestamp" sortable>
        <template #body="{ data }">
          {{ formatDateTime(data.timestamp) }}
        </template>
      </Column>

      <Column field="action" header="Action" sortable>
        <template #body="{ data }">
          <Tag :value="data.action" :severity="getActionSeverity(data.action)" />
        </template>
      </Column>

      <Column field="user" header="User" sortable>
        <template #body="{ data }">
          {{ data.user || 'System' }}
        </template>
      </Column>

      <Column field="changes" header="Changes">
        <template #body="{ data }">
          <div v-if="data.changes" class="changes">
            <div v-for="(change, key) in data.changes" :key="key" class="change-item">
              <strong>{{ key }}:</strong>
              <span class="old-value">{{ change.old }}</span>
              <i class="pi pi-arrow-right"></i>
              <span class="new-value">{{ change.new }}</span>
            </div>
          </div>
          <span v-else class="no-changes">No changes</span>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSpecialConsiderations } from '../../composables/useSpecialConsiderations';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';

interface Props {
  specialconsiderationId: string;
}

const props = defineProps<Props>();

const { getAuditTrail, loading } = useSpecialConsiderations();
const auditLog = ref<any[]>([]);

const loadAuditLog = async () => {
  auditLog.value = await getAuditTrail(props.specialconsiderationId);
};

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString();
};

const getActionSeverity = (action: string) => {
  const severityMap: Record<string, string> = {
    created: 'success',
    updated: 'info',
    deleted: 'danger',
    transitioned: 'warning',
    assigned: 'info',
  };
  return severityMap[action] || 'secondary';
};

onMounted(() => {
  loadAuditLog();
});
</script>

<style scoped>
.audit-viewer {
  width: 100%;
}

.changes {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.old-value {
  color: var(--red-500);
  text-decoration: line-through;
}

.new-value {
  color: var(--green-500);
}

.no-changes {
  color: var(--text-color-secondary);
  font-style: italic;
}
</style>
