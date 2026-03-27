import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LoadingSpinner from '../LoadingSpinner.vue'

describe('LoadingSpinner', () => {
  it('should render spinner icon', () => {
    const wrapper = mount(LoadingSpinner)

    expect(wrapper.find('.pi-spinner').exists()).toBe(true)
    expect(wrapper.find('.pi-spin').exists()).toBe(true)
  })

  it('should display custom message', () => {
    const wrapper = mount(LoadingSpinner, {
      props: { message: 'Loading data...' }
    })

    expect(wrapper.text()).toContain('Loading data...')
  })

  it('should display default message when none provided', () => {
    const wrapper = mount(LoadingSpinner)

    expect(wrapper.text()).toContain('Loading...')
  })
})
