<template>
  <div class="loading-spinner">
    <i class="pi pi-spinner pi-spin"></i>
    <p class="loading-message">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string
}

withDefaults(defineProps<Props>(), {
  message: 'Loading...'
})
</script>

<style scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  gap: 1rem;
}

.pi-spinner {
  font-size: 2rem;
  color: var(--color-primary, #3b82f6);
}

.loading-message {
  color: var(--color-gray-600, #6b7280);
  font-size: 0.875rem;
}
</style>
