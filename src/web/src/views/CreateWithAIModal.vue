<template>
  <Dialog
    :visible="visible"
    modal
    :closable="true"
    :style="{ width: '90vw', maxWidth: '1200px' }"
    @update:visible="$emit('close')"
  >
    <template #header>
      <div class="modal-header">
        <i class="pi pi-sparkles" style="font-size: 1.5rem; color: var(--primary-color);"></i>
        <h2>Create Manifest with AI</h2>
      </div>
    </template>

    <!-- Mode Toggle -->
    <TabView v-model:activeIndex="activeMode" class="mode-toggle">
      <TabPanel header="Chat" data-test="mode-tab" data-mode="chat">
        <div data-test="chat-panel" class="ai-modal">
      <!-- Left Panel: Chat Interface -->
      <div class="chat-panel">
        <div class="chat-messages">
          <div
            v-for="(message, index) in messages"
            :key="index"
            class="message"
            :class="`message-${message.role}`"
          >
            <div class="message-content">{{ message.content }}</div>
          </div>

          <div v-if="isLoading" class="message message-assistant">
            <div class="message-content">
              <i class="pi pi-spin pi-spinner"></i>
              Thinking...
            </div>
          </div>

          <div v-if="messages.length === 0" class="empty-state">
            <i class="pi pi-comments"></i>
            <p>Describe the entity you want to create</p>
            <p class="example-text">
              Example: "Create an Incident entity for emergency management with fields for title, severity, and location"
            </p>
          </div>
        </div>

        <div class="chat-input-area">
          <InputText
            v-model="userInput"
            placeholder="Describe your entity..."
            data-test="chat-input"
            @keyup.enter="handleSend"
            :disabled="isLoading"
            class="chat-input"
          />
          <Button
            icon="pi pi-send"
            @click="handleSend"
            data-test="send-button"
            :disabled="!userInput.trim() || isLoading"
          />
        </div>
      </div>

      <!-- Right Panel: Manifest Preview -->
      <div class="preview-panel" data-test="manifest-preview">
        <div v-if="draftManifest" class="preview-content">
          <ManifestPreview :manifest="draftManifest" />

          <div v-if="hasCompleteDraft" class="actions">
            <Button
              label="Submit Manifest"
              icon="pi pi-check"
              severity="success"
              @click="handleSubmit"
              :disabled="isLoading"
            />
            <Button
              label="Switch to Manual"
              icon="pi pi-pencil"
              severity="secondary"
              text
              @click="handleSwitchToManual"
            />
          </div>
        </div>

        <div v-else class="preview-empty">
          <i class="pi pi-file-code"></i>
          <p>Manifest preview will appear here</p>
          <p class="help-text">
            Chat with AI to generate your entity manifest
          </p>
        </div>
      </div>
        </div>
      </TabPanel>

      <TabPanel header="Document" data-test="mode-tab" data-mode="document">
        <div data-test="document-panel">
          <!-- Document mode placeholder -->
          <p>Document mode coming soon</p>
        </div>
      </TabPanel>
    </TabView>

    <template #footer>
      <Button
        label="Cancel"
        icon="pi pi-times"
        text
        @click="$emit('close')"
        data-test="cancel"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import ManifestPreview from '../components/ManifestPreview.vue'
import { useAIChat } from '../composables/useAIChat'

interface Props {
  visible: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
  submit: [manifest: any]
  switchToManual: [draft?: any]
}>()

const {
  messages,
  isLoading,
  draftManifest,
  hasCompleteDraft,
  sendMessage
} = useAIChat()

const userInput = ref('')
const activeMode = ref(0) // 0 = Chat, 1 = Document

function handleSend() {
  if (!userInput.value.trim() || isLoading.value) return

  sendMessage(userInput.value)
  userInput.value = ''
}

function handleSubmit() {
  if (!draftManifest.value) return

  emit('submit', draftManifest.value)
  emit('close')
}

function handleSwitchToManual() {
  emit('switchToManual', draftManifest.value)
  emit('close')
}
</script>

<style scoped>
.mode-toggle {
  margin-bottom: 1rem;
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
}

.ai-modal {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  height: 600px;
  max-height: 70vh;
}

/* Chat Panel */
.chat-panel {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--surface-border);
  padding-right: 1.5rem;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-height: 200px;
}

.message {
  display: flex;
  flex-direction: column;
}

.message-content {
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  max-width: 85%;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.message-user .message-content {
  background: var(--primary-color);
  color: white;
  align-self: flex-end;
  margin-left: auto;
}

.message-assistant .message-content {
  background: var(--surface-100);
  color: var(--text-color);
  align-self: flex-start;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: var(--text-color-secondary);
  padding: 2rem;
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-state p {
  margin: 0.5rem 0;
}

.example-text {
  font-size: 0.875rem;
  font-style: italic;
  opacity: 0.7;
  max-width: 400px;
}

.chat-input-area {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-shrink: 0;
  padding-top: 0.5rem;
}

.chat-input {
  flex: 1;
}

/* Preview Panel */
.preview-panel {
  display: flex;
  flex-direction: column;
}

.preview-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.preview-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  color: var(--text-color-secondary);
}

.preview-empty i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.preview-empty p {
  margin: 0.5rem 0;
}

.help-text {
  font-size: 0.875rem;
  opacity: 0.7;
}

.actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

/* Responsive */
@media (max-width: 768px) {
  .ai-modal {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .chat-panel {
    border-right: none;
    border-bottom: 1px solid var(--surface-border);
    padding-right: 0;
    padding-bottom: 1rem;
  }
}
</style>
