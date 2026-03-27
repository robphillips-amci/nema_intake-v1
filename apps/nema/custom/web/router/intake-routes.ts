/**
 * Custom Intake Routes for Survivor-Facing Wizard
 *
 * These routes are public (no authentication required) and provide
 * the intake wizard flow for disaster survivors.
 */

import type { RouteRecordRaw } from 'vue-router';

export const intakeRoutes: RouteRecordRaw[] = [
  {
    path: '/intake',
    name: 'intake',
    component: () => import('../components/wizard/IntakeWizard.vue'),
    meta: {
      requiresAuth: false,
      title: 'Disaster Assistance Application',
      layout: 'wizard',
    },
  },
  {
    path: '/intake/resume',
    name: 'intake-resume',
    component: () => import('../components/IntakeResume.vue'),
    meta: {
      requiresAuth: false,
      title: 'Resume Application',
      layout: 'wizard',
    },
  },
  {
    path: '/intake/status/:confirmationCode',
    name: 'intake-status',
    component: () => import('../components/IntakeStatus.vue'),
    meta: {
      requiresAuth: false,
      title: 'Application Status',
      layout: 'wizard',
    },
  },
];
