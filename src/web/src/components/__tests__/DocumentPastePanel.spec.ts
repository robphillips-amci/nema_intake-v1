import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import DocumentPastePanel from '../DocumentPastePanel.vue'

describe('DocumentPastePanel', () => {
  const mountOptions = {
    global: {
      plugins: [PrimeVue]
    }
  }

  it('should render textarea', () => {
    const wrapper = mount(DocumentPastePanel, mountOptions)

    expect(wrapper.exists()).toBe(true)
    // Textarea should be rendered
    const textarea = wrapper.find('textarea')
    expect(textarea.exists()).toBe(true)
  })

  it('should show character count', async () => {
    const wrapper = mount(DocumentPastePanel, mountOptions)
    const textarea = wrapper.find('textarea')

    await textarea.setValue('Test document with some content')

    expect(wrapper.text()).toContain('31 characters')
  })

  it('should emit text-changed when content updates', async () => {
    const wrapper = mount(DocumentPastePanel, mountOptions)
    const textarea = wrapper.find('textarea')

    await textarea.setValue('Test content')

    expect(wrapper.emitted('text-changed')).toBeTruthy()
    expect(wrapper.emitted('text-changed')?.[0]).toEqual(['Test content'])
  })

  it('should show error for content too short', async () => {
    const wrapper = mount(DocumentPastePanel, mountOptions)
    const textarea = wrapper.find('textarea')

    await textarea.setValue('Short')

    expect(wrapper.emitted('validation-error')).toBeTruthy()
    const error = wrapper.emitted('validation-error')?.[0][0] as string
    expect(error).toContain('at least 50 characters')
  })

  it('should show error for content too long', async () => {
    const wrapper = mount(DocumentPastePanel, mountOptions)
    const textarea = wrapper.find('textarea')

    const longText = 'x'.repeat(50001)
    await textarea.setValue(longText)

    expect(wrapper.emitted('validation-error')).toBeTruthy()
    const error = wrapper.emitted('validation-error')?.[0][0] as string
    expect(error).toContain('50,000 characters')
  })

  it('should clear content when clear button clicked', async () => {
    const wrapper = mount(DocumentPastePanel, mountOptions)
    const textarea = wrapper.find('textarea')

    await textarea.setValue('Test content')

    const clearButton = wrapper.find('[data-test="clear-button"]')
    await clearButton.trigger('click')

    const emittedEvents = wrapper.emitted('text-changed') as any[]
    expect(emittedEvents[emittedEvents.length - 1]).toEqual([''])
  })
})
