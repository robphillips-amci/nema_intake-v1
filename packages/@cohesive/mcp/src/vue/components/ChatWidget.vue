<template>
  <div class="chat-widget" :class="{ expanded: isExpanded }">
    <!-- Floating chat button -->
    <button
      @click="toggleChat"
      class="chat-toggle"
      aria-label="Toggle AI Assistant"
    >
      <i class="pi pi-comments" />
    </button>

    <!-- Expandable chat panel -->
    <div v-if="isExpanded" class="chat-panel card">
      <div class="chat-header card-header">
        <h3 class="text-lg font-semibold">AI Assistant</h3>
        <button @click="toggleChat" aria-label="Close chat">
          <i class="pi pi-times" />
        </button>
      </div>

      <div class="chat-messages card-content" ref="messagesContainer">
        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="['message', msg.role]"
        >
          <div class="message-content">{{ msg.content }}</div>
          <div class="message-time">{{ formatTime(msg.timestamp) }}</div>
        </div>

        <div v-if="isLoading" class="message assistant loading">
          <div class="message-content">
            <i class="pi pi-spin pi-spinner" /> Thinking...
          </div>
        </div>
      </div>

      <div class="chat-input card-footer">
        <input
          v-model="inputMessage"
          @keyup.enter="sendMessage"
          :disabled="isLoading"
          placeholder="Ask me anything or describe what you'd like to do..."
          class="form-control"
        />
        <button
          @click="sendMessage"
          :disabled="isLoading || !inputMessage.trim()"
          class="btn btn-primary"
        >
          <i class="pi pi-send" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { useChat } from '../composables/useChat.js';

const { messages, isLoading, sendMessage: sendChatMessage } = useChat();

const isExpanded = ref(false);
const inputMessage = ref('');
const messagesContainer = ref<HTMLElement | null>(null);

function toggleChat() {
  isExpanded.value = !isExpanded.value;
  if (isExpanded.value) {
    nextTick(() => scrollToBottom());
  }
}

async function sendMessage() {
  if (!inputMessage.value.trim() || isLoading.value) return;

  const message = inputMessage.value;
  inputMessage.value = '';

  await sendChatMessage(message);
  nextTick(() => scrollToBottom());
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
}

function formatTime(timestamp: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric'
  }).format(timestamp);
}
</script>

<style scoped>
/* Styles use @cohesive/ui design tokens */
.chat-widget {
  position: fixed;
  bottom: var(--spacing-lg);
  right: var(--spacing-lg);
  z-index: 1000;
}

.chat-toggle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.chat-toggle:hover {
  background: var(--color-primary-dark);
  transform: scale(1.05);
}

.chat-panel {
  position: absolute;
  bottom: 72px;
  right: 0;
  width: 400px;
  height: 600px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--color-gray-200);
}

.chat-header button {
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--spacing-sm);
  color: var(--color-gray-600);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.message {
  display: flex;
  flex-direction: column;
  max-width: 80%;
}

.message.user {
  align-self: flex-end;
}

.message.user .message-content {
  background: var(--color-primary);
  color: white;
}

.message.assistant {
  align-self: flex-start;
}

.message.assistant .message-content {
  background: var(--color-gray-100);
  color: var(--color-gray-900);
}

.message-content {
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 12px;
  word-wrap: break-word;
}

.message-time {
  font-size: var(--text-xs);
  color: var(--color-gray-500);
  margin-top: var(--spacing-xs);
  padding: 0 var(--spacing-sm);
}

.chat-input {
  display: flex;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border-top: 1px solid var(--color-gray-200);
}

.chat-input input {
  flex: 1;
}

.chat-input button {
  padding: var(--spacing-sm) var(--spacing-md);
}
</style>
