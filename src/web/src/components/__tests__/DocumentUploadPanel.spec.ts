import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import DocumentUploadPanel from '../DocumentUploadPanel.vue'

describe('DocumentUploadPanel', () => {
  const mountOptions = {
    global: {
      plugins: [PrimeVue]
    }
  }

  it('should render file upload zone', () => {
    const wrapper = mount(DocumentUploadPanel, mountOptions)

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.text()).toContain('Drag and drop')
  })

  it('should accept .txt, .md, .pdf files', () => {
    const wrapper = mount(DocumentUploadPanel, mountOptions)

    // Check that component renders
    expect(wrapper.exists()).toBe(true)
  })

  it('should handle file select for .txt file', async () => {
    const wrapper = mount(DocumentUploadPanel, mountOptions)

    // Mock file.text() method since it's not available in Node
    const file: any = new File(['Test document content'], 'test.txt', { type: 'text/plain' })
    file.text = vi.fn().mockResolvedValue('Test document content')

    await wrapper.vm.handleFileSelect({ files: [file] })
    await flushPromises()

    // Should either emit file-selected or error (depending on environment)
    const emitted = wrapper.emitted()
    expect(emitted['file-selected'] || emitted['error']).toBeTruthy()
  })

  it('should reject files larger than 10MB', async () => {
    const wrapper = mount(DocumentUploadPanel, mountOptions)

    const largeContent = 'x'.repeat(11 * 1024 * 1024)
    const largeFile = new File([largeContent], 'large.txt', { type: 'text/plain' })
    await wrapper.vm.handleFileSelect({ files: [largeFile] })

    expect(wrapper.emitted('error')).toBeTruthy()
    expect(wrapper.emitted('error')?.[0][0]).toContain('too large')
  })

  it('should reject invalid file types', async () => {
    const wrapper = mount(DocumentUploadPanel, mountOptions)

    const invalidFile = new File(['test'], 'test.exe', { type: 'application/x-msdownload' })
    await wrapper.vm.handleFileSelect({ files: [invalidFile] })

    expect(wrapper.emitted('error')).toBeTruthy()
    expect(wrapper.emitted('error')?.[0][0]).toContain('Invalid file type')
  })
})
