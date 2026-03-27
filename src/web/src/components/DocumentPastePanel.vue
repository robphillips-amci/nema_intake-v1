<template>
  <div class="document-paste-panel">
    <div class="paste-instructions">
      <i class="pi pi-file-edit" style="font-size: 2rem; color: var(--primary-color);"></i>
      <p class="primary-text">Paste your use case or design document</p>
      <p class="help-text">Minimum 50 characters, maximum 50,000 characters</p>
    </div>

    <Textarea
      v-model="text"
      rows="15"
      placeholder="Paste your document content here...

Example:
We need an emergency management system with the following entities:

1. Incident - tracks emergency incidents with title, severity, location
2. Resource - manages equipment and personnel that can be assigned
3. Location - geographic areas where incidents occur"
      class="document-textarea"
      @input="handleTextChange"
    />

    <div class="metadata">
      <span class="character-count" :class="{ error: validationError }">
        {{ text.length }} characters
      </span>
      <Button
        v-if="text.length > 0"
        label="Clear"
        icon="pi pi-times"
        text
        size="small"
        @click="clearText"
        data-test="clear-button"
      />
    </div>

    <Message v-if="validationError" severity="error" :closable="false">
      {{ validationError }}
    </Message>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'

const emit = defineEmits<{
  'text-changed': [text: string]
  'validation-error': [message: string | null]
}>()

const text = ref('')
const validationError = ref<string | null>(null)

const MIN_LENGTH = 50
const MAX_LENGTH = 50000

function validateText(value: string): string | null {
  if (value.length > 0 && value.length < MIN_LENGTH) {
    return `Document must be at least ${MIN_LENGTH} characters.`
  }

  if (value.length > MAX_LENGTH) {
    return `Document must not exceed ${MAX_LENGTH.toLocaleString()} characters.`
  }

  return null
}

function handleTextChange() {
  const error = validateText(text.value)
  validationError.value = error
  emit('validation-error', error)
  emit('text-changed', text.value)
}

function clearText() {
  text.value = ''
  validationError.value = null
  emit('text-changed', '')
  emit('validation-error', null)
}

watch(text, handleTextChange)
</script>

<style scoped>
.document-paste-panel {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.paste-instructions {
  text-align: center;
  margin-bottom: 1rem;
}

.paste-instructions i {
  display: block;
  margin-bottom: 1rem;
}

.primary-text {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0.5rem 0;
}

.help-text {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
  margin-top: 0.5rem;
}

.document-textarea {
  width: 100%;
  font-family: monospace;
  font-size: 0.875rem;
}

.metadata {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.character-count {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.character-count.error {
  color: var(--red-500);
  font-weight: 600;
}
</style>
