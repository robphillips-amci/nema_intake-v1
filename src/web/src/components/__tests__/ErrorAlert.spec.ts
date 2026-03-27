import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ErrorAlert from '../ErrorAlert.vue'

describe('ErrorAlert', () => {
  it('should render error icon and message', () => {
    const wrapper = mount(ErrorAlert, {
      props: { message: 'Something went wrong' }
    })

    expect(wrapper.find('.pi-exclamation-circle').exists()).toBe(true)
    expect(wrapper.text()).toContain('Something went wrong')
  })

  it('should display default message when none provided', () => {
    const wrapper = mount(ErrorAlert)

    expect(wrapper.text()).toContain('An error occurred')
  })

  it('should emit retry event when retry button clicked', async () => {
    const wrapper = mount(ErrorAlert, {
      props: {
        message: 'Failed to load data',
        retryable: true
      }
    })

    await wrapper.find('button').trigger('click')

    expect(wrapper.emitted('retry')).toBeTruthy()
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('should not show retry button when not retryable', () => {
    const wrapper = mount(ErrorAlert, {
      props: {
        message: 'Fatal error',
        retryable: false
      }
    })

    expect(wrapper.find('button').exists()).toBe(false)
  })
})
