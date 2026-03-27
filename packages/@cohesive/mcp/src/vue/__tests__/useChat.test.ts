import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useChat } from '../composables/useChat.js';
import axios from 'axios';

vi.mock('axios');

describe('useChat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset module state
    vi.resetModules();
  });

  it('should initialize with empty messages and not loading', async () => {
    const { useChat } = await import('../composables/useChat.js');
    const { messages, isLoading } = useChat();

    expect(messages.value).toEqual([]);
    expect(isLoading.value).toBe(false);
  });

  it('should send message and add user + assistant messages', async () => {
    const mockResponse = {
      data: {
        message: {
          role: 'assistant',
          content: 'Hello! How can I help?'
        }
      }
    };

    vi.mocked(axios.post).mockResolvedValueOnce(mockResponse);

    const { useChat } = await import('../composables/useChat.js');
    const { messages, sendMessage } = useChat();

    await sendMessage('Hello');

    expect(messages.value).toHaveLength(2);
    expect(messages.value[0].role).toBe('user');
    expect(messages.value[0].content).toBe('Hello');
    expect(messages.value[1].role).toBe('assistant');
    expect(messages.value[1].content).toBe('Hello! How can I help?');
  });

  it('should handle API errors gracefully', async () => {
    vi.mocked(axios.post).mockRejectedValueOnce(new Error('Network error'));

    const { useChat } = await import('../composables/useChat.js');
    const { messages, sendMessage } = useChat();

    await sendMessage('Hello');

    expect(messages.value).toHaveLength(2);
    expect(messages.value[1].role).toBe('assistant');
    expect(messages.value[1].content).toContain('error');
    expect(messages.value[1].content).toContain('Network error');
  });

  it('should set loading state during API call', async () => {
    let resolvePost: any;
    const postPromise = new Promise((resolve) => {
      resolvePost = resolve;
    });

    vi.mocked(axios.post).mockReturnValueOnce(postPromise as any);

    const { useChat } = await import('../composables/useChat.js');
    const { isLoading, sendMessage } = useChat();

    const sendPromise = sendMessage('Hello');

    // Should be loading immediately
    expect(isLoading.value).toBe(true);

    // Resolve the request
    resolvePost({
      data: { message: { role: 'assistant', content: 'Response' } }
    });

    await sendPromise;

    // Should not be loading after completion
    expect(isLoading.value).toBe(false);
  });

  it('should build conversation history correctly', async () => {
    const mockResponse = {
      data: {
        message: {
          role: 'assistant',
          content: 'Response'
        }
      }
    };

    vi.mocked(axios.post).mockResolvedValue(mockResponse);

    const { useChat } = await import('../composables/useChat.js');
    const { sendMessage } = useChat();

    await sendMessage('First message');
    await sendMessage('Second message');

    // Check the second call had correct history
    const secondCall = vi.mocked(axios.post).mock.calls[1];
    expect(secondCall[1].history).toHaveLength(2);
    expect(secondCall[1].history[0].role).toBe('user');
    expect(secondCall[1].history[0].content).toBe('First message');
    expect(secondCall[1].history[1].role).toBe('assistant');
  });

  it('should clear messages', async () => {
    const mockResponse = {
      data: {
        message: {
          role: 'assistant',
          content: 'Response'
        }
      }
    };

    vi.mocked(axios.post).mockResolvedValueOnce(mockResponse);

    const { useChat } = await import('../composables/useChat.js');
    const { messages, sendMessage, clearMessages } = useChat();

    await sendMessage('Hello');
    expect(messages.value).toHaveLength(2);

    clearMessages();
    expect(messages.value).toHaveLength(0);
  });
});
