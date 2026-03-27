<template>
  <div class="manifest-preview">
    <div class="preview-header">
      <h4>Manifest Preview</h4>
      <Button
        icon="pi pi-copy"
        label="Copy"
        text
        @click="copyToClipboard"
      />
    </div>
    <pre class="json-preview">{{ formattedManifest }}</pre>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'

interface Props {
  manifest: any
}

const props = defineProps<Props>()

const formattedManifest = computed(() => {
  return JSON.stringify(props.manifest, null, 2)
})

function copyToClipboard() {
  navigator.clipboard.writeText(formattedManifest.value)
  // Note: Toast integration can be added when ToastService is set up
}
</script>

<style scoped>
.manifest-preview {
  border: 1px solid var(--surface-border);
  border-radius: var(--border-radius);
  overflow: hidden;
  background: var(--surface-card);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: var(--surface-50);
  border-bottom: 1px solid var(--surface-border);
}

.preview-header h4 {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-color);
}

.json-preview {
  padding: 1rem;
  background: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
  font-size: 0.875rem;
  line-height: 1.6;
  overflow-x: auto;
  margin: 0;
  max-height: 400px;
  overflow-y: auto;
}
</style>
