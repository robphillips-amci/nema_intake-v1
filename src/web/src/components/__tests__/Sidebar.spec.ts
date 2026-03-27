import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import Sidebar from '../Sidebar.vue'

describe('Sidebar', () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/dashboard' },
      { path: '/dashboard', component: { template: '<div>Dashboard</div>' } },
      { path: '/manifests', component: { template: '<div>Manifests</div>' } },
      { path: '/patterns', component: { template: '<div>Patterns</div>' } },
      { path: '/reviews', component: { template: '<div>Reviews</div>' } }
    ]
  })

  it('should render navigation items', () => {
    const wrapper = mount(Sidebar, {
      global: {
        plugins: [router]
      }
    })

    expect(wrapper.text()).toContain('Dashboard')
    expect(wrapper.text()).toContain('Manifests')
    expect(wrapper.text()).toContain('Pattern Library')
    expect(wrapper.text()).toContain('Reviews')
  })

  it('should highlight active route', async () => {
    const wrapper = mount(Sidebar, {
      global: {
        plugins: [router]
      }
    })

    await router.push('/dashboard')
    await router.isReady()

    const dashboardLink = wrapper.find('a[href="/dashboard"]')
    expect(dashboardLink.classes()).toContain('active')
  })

  it('should show pending reviews badge when count > 0', async () => {
    const wrapper = mount(Sidebar, {
      props: {
        pendingReviewsCount: 5
      },
      global: {
        plugins: [router]
      }
    })

    expect(wrapper.text()).toContain('5')
  })

  it('should emit collapse event on mobile toggle', async () => {
    const wrapper = mount(Sidebar, {
      props: {
        isCollapsed: false
      },
      global: {
        plugins: [router]
      }
    })

    const toggleButton = wrapper.find('.mobile-toggle')
    expect(toggleButton.exists()).toBe(true)

    await toggleButton.trigger('click')
    expect(wrapper.emitted('toggle')).toBeTruthy()
  })

  it('should apply collapsed class when isCollapsed is true', () => {
    const wrapper = mount(Sidebar, {
      props: {
        isCollapsed: true
      },
      global: {
        plugins: [router]
      }
    })

    expect(wrapper.find('.sidebar').classes()).toContain('collapsed')
  })
})
