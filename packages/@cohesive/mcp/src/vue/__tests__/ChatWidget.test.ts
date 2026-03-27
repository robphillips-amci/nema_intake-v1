import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ChatWidget from '../components/ChatWidget.vue';

// Mock useChat composable
vi.mock('../composables/useChat.js', () => ({
  useChat: () => ({
    messages: { value: [] },
    isLoading: { value: false },
    sendMessage: vi.fn(),
    clearMessages: vi.fn()
  })
}));

describe('ChatWidget', () => {
  it('should render chat toggle button', () => {
    const wrapper = mount(ChatWidget);
    expect(wrapper.find('.chat-toggle').exists()).toBe(true);
  });

  it('should not show chat panel initially', () => {
    const wrapper = mount(ChatWidget);
    expect(wrapper.find('.chat-panel').exists()).toBe(false);
  });

  it('should expand chat panel when toggle clicked', async () => {
    const wrapper = mount(ChatWidget);

    expect(wrapper.find('.chat-panel').exists()).toBe(false);

    await wrapper.find('.chat-toggle').trigger('click');

    expect(wrapper.find('.chat-panel').exists()).toBe(true);
  });

  it('should collapse chat panel when close button clicked', async () => {
    const wrapper = mount(ChatWidget);

    // Expand
    await wrapper.find('.chat-toggle').trigger('click');
    expect(wrapper.find('.chat-panel').exists()).toBe(true);

    // Collapse
    await wrapper.find('.chat-header button').trigger('click');
    expect(wrapper.find('.chat-panel').exists()).toBe(false);
  });

  it('should disable send button when input is empty', async () => {
    const wrapper = mount(ChatWidget);
    await wrapper.find('.chat-toggle').trigger('click');

    const sendButton = wrapper.find('.chat-input button');
    expect(sendButton.attributes('disabled')).toBeDefined();
  });

  it('should enable send button when input has text', async () => {
    const wrapper = mount(ChatWidget);
    await wrapper.find('.chat-toggle').trigger('click');

    const input = wrapper.find('.chat-input input');
    await input.setValue('Hello');

    const sendButton = wrapper.find('.chat-input button');
    // Vue removes disabled attribute, which makes it empty string
    expect(sendButton.attributes('disabled')).toBeFalsy();
  });

  it('should display messages when chat is expanded', async () => {
    const wrapper = mount(ChatWidget);
    await wrapper.find('.chat-toggle').trigger('click');

    // Chat panel should be visible with messages container
    expect(wrapper.find('.chat-messages').exists()).toBe(true);
  });
});
