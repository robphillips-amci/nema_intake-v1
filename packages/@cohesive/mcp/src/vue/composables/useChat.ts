import { ref, computed } from 'vue';
import axios from 'axios';

/**
 * Chat message interface
 */
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Module-level state (shared across all component instances)
const messages = ref<Message[]>([]);
const isLoading = ref(false);

/**
 * Composable for managing chat state and API communication.
 * Uses module-level state to persist conversation across component remounts.
 *
 * @returns Chat state and methods
 *
 * @example
 * ```vue
 * <script setup>
 * import { useChat } from '@cohesive/mcp/vue';
 *
 * const { messages, isLoading, sendMessage, clearMessages } = useChat();
 * </script>
 * ```
 */
export function useChat() {
  const sendMessage = async (content: string) => {
    // Add user message immediately
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date()
    };
    messages.value.push(userMessage);

    isLoading.value = true;

    try {
      // Build history for API (exclude the message we just added)
      const history = messages.value
        .slice(0, -1)
        .map(msg => ({ role: msg.role, content: msg.content }));

      // Call chat endpoint
      const response = await axios.post('/api/chat', {
        message: content,
        history
      });

      // Add assistant response
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.data.message.content,
        timestamp: new Date()
      };
      messages.value.push(assistantMessage);

    } catch (error: any) {
      // Add error message
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I apologize, but I encountered an error: ${error.message}`,
        timestamp: new Date()
      };
      messages.value.push(errorMessage);
    } finally {
      isLoading.value = false;
    }
  };

  const clearMessages = () => {
    messages.value = [];
  };

  return {
    messages: computed(() => messages.value),
    isLoading: computed(() => isLoading.value),
    sendMessage,
    clearMessages
  };
}
