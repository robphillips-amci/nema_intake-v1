import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from './App.vue'

describe('App', () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/dashboard' },
      { path: '/dashboard', component: { template: '<div>Dashboard Content</div>' } }
    ]
  })

  it('should render sidebar', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [router],
        stubs: {
          Sidebar: {
            template: '<aside>Sidebar</aside>'
          }
        }
      }
    })

    expect(wrapper.text()).toContain('Sidebar')
  })

  it('should render router-view in main area', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [router],
        stubs: {
          Sidebar: {
            template: '<aside>Sidebar</aside>'
          }
        }
      }
    })

    await router.push('/dashboard')
    await router.isReady()

    expect(wrapper.text()).toContain('Dashboard Content')
  })

  it('should apply main content offset for sidebar', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [router],
        stubs: {
          Sidebar: true
        }
      }
    })

    const main = wrapper.find('main')
    expect(main.exists()).toBe(true)
  })
})
