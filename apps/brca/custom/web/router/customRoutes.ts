/**
 * Custom routes that extend the generated routes
 *
 * These routes are added to the main router in addition to auto-generated routes.
 * Import this file in your main app setup to add custom pages.
 */
import type { RouteRecordRaw } from 'vue-router';

export const customRoutes: RouteRecordRaw[] = [
  {
    path: 'eligibility',
    name: 'eligibility',
    component: () => import('../pages/EligibilityPage.vue'),
    meta: { title: 'Program Eligibility' },
  },
];

/**
 * Sidebar menu items for custom routes
 */
export const customMenuItems = [
  {
    label: 'Eligibility Check',
    icon: 'pi pi-check-circle',
    to: '/eligibility',
  },
];
