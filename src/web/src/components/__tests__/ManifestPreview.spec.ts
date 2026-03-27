import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ManifestPreview from '../ManifestPreview.vue'

describe('ManifestPreview', () => {
  it('should render JSON manifest', () => {
    const manifest = {
      entity: 'Incident',
      namespace: 'emergency-mgmt',
      fields: []
    }

    const wrapper = mount(ManifestPreview, {
      props: { manifest }
    })

    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('emergency-mgmt')
  })
})
