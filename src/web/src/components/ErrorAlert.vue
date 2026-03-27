<template>
  <div class="error-alert">
    <div class="error-content">
      <i class="pi pi-exclamation-circle"></i>
      <p class="error-message">{{ message }}</p>
    </div>
    <button v-if="retryable" class="retry-button" @click="$emit('retry')">
      <i class="pi pi-refresh"></i>
      Retry
    </button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string
  retryable?: boolean
}

withDefaults(defineProps<Props>(), {
  message: 'An error occurred',
  retryable: false
})

defineEmits<{
  retry: []
}>()
</script>

<style scoped>
.error-alert {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background: var(--color-red-50, #fef2f2);
  border: 1px solid var(--color-red-200, #fecaca);
  border-radius: 0.5rem;
  color: var(--color-red-700, #b91c1c);
}

.error-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.pi-exclamation-circle {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.error-message {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
}

.retry-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--color-red-600, #dc2626);
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  align-self: flex-start;
}

.retry-button:hover {
  background: var(--color-red-700, #b91c1c);
}
</style>
