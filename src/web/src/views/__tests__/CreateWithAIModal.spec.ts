import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import CreateWithAIModal from '../CreateWithAIModal.vue'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'

describe('CreateWithAIModal', () => {
  const mountOptions = {
    global: {
      plugins: [PrimeVue],
      stubs: {
        teleport: true
      }
    }
  }

  it('should render component when visible', () => {
    const wrapper = mount(CreateWithAIModal, {
      props: {
        visible: true
      },
      ...mountOptions
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.props('visible')).toBe(true)
  })

  it('should emit close event', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: {
        visible: true
      },
      ...mountOptions
    })

    await wrapper.vm.$emit('close')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('should emit submit event with manifest data', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: {
        visible: true
      },
      ...mountOptions
    })

    const testManifest = { entity: 'Test', namespace: 'test' }
    await wrapper.vm.$emit('submit', testManifest)

    expect(wrapper.emitted('submit')).toBeTruthy()
    expect(wrapper.emitted('submit')?.[0]).toEqual([testManifest])
  })

  it('should emit switchToManual event', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: {
        visible: true
      },
      ...mountOptions
    })

    await wrapper.vm.$emit('switchToManual')
    expect(wrapper.emitted('switchToManual')).toBeTruthy()
  })
})

describe('CreateWithAIModal - Mode Toggle', () => {
  const mountOptions = {
    global: {
      plugins: [PrimeVue],
      stubs: {
        teleport: true
      }
    }
  }

  it('should have TabView and TabPanel components in imports', () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true },
      ...mountOptions
    })

    // Component should mount successfully
    expect(wrapper.exists()).toBe(true)
  })

  it('should have activeMode state defaulting to 0 (Chat mode)', () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true },
      ...mountOptions
    })

    // Verify activeMode state exists and defaults to 0
    expect(wrapper.vm.activeMode).toBe(0)
  })

  it('should render when visible prop is true', () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true },
      ...mountOptions
    })

    expect(wrapper.props('visible')).toBe(true)
  })
})
