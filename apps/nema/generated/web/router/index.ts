// Generated: router/index.ts
import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuth } from '../composables/useAuth.js';
import MainLayout from '../layouts/MainLayout.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('../components/Dashboard.vue'),
        meta: { title: 'Dashboard' },
      },
      {
        path: 'assistances',
        name: 'assistances',
        component: () => import('../components/assistances/AssistanceList.vue'),
        meta: { title: 'assistances' },
      },
      {
        path: 'assistances/new',
        name: 'assistances-create',
        component: () => import('../components/assistances/AssistanceForm.vue'),
        meta: { title: 'Create Assistance' },
      },
      {
        path: 'assistances/:id',
        name: 'assistances-detail',
        component: () => import('../components/assistances/AssistanceDetail.vue'),
        meta: { title: 'Assistance Details' },
      },
      {
        path: 'assistances/:id/edit',
        name: 'assistances-edit',
        component: () => import('../components/assistances/AssistanceForm.vue'),
        meta: { title: 'Edit Assistance' },
      },
      {
        path: 'disasterevents',
        name: 'disasterevents',
        component: () => import('../components/disasterevents/DisasterEventList.vue'),
        meta: { title: 'disasterevents' },
      },
      {
        path: 'disasterevents/new',
        name: 'disasterevents-create',
        component: () => import('../components/disasterevents/DisasterEventForm.vue'),
        meta: { title: 'Create DisasterEvent' },
      },
      {
        path: 'disasterevents/:id',
        name: 'disasterevents-detail',
        component: () => import('../components/disasterevents/DisasterEventDetail.vue'),
        meta: { title: 'DisasterEvent Details' },
      },
      {
        path: 'disasterevents/:id/edit',
        name: 'disasterevents-edit',
        component: () => import('../components/disasterevents/DisasterEventForm.vue'),
        meta: { title: 'Edit DisasterEvent' },
      },
      {
        path: 'disasterprograms',
        name: 'disasterprograms',
        component: () => import('../components/disasterprograms/DisasterProgramList.vue'),
        meta: { title: 'disasterprograms' },
      },
      {
        path: 'disasterprograms/new',
        name: 'disasterprograms-create',
        component: () => import('../components/disasterprograms/DisasterProgramForm.vue'),
        meta: { title: 'Create DisasterProgram' },
      },
      {
        path: 'disasterprograms/:id',
        name: 'disasterprograms-detail',
        component: () => import('../components/disasterprograms/DisasterProgramDetail.vue'),
        meta: { title: 'DisasterProgram Details' },
      },
      {
        path: 'disasterprograms/:id/edit',
        name: 'disasterprograms-edit',
        component: () => import('../components/disasterprograms/DisasterProgramForm.vue'),
        meta: { title: 'Edit DisasterProgram' },
      },
      {
        path: 'eligibilitydeterminations',
        name: 'eligibilitydeterminations',
        component: () => import('../components/eligibilitydeterminations/EligibilityDeterminationList.vue'),
        meta: { title: 'eligibilitydeterminations' },
      },
      {
        path: 'eligibilitydeterminations/new',
        name: 'eligibilitydeterminations-create',
        component: () => import('../components/eligibilitydeterminations/EligibilityDeterminationForm.vue'),
        meta: { title: 'Create EligibilityDetermination' },
      },
      {
        path: 'eligibilitydeterminations/:id',
        name: 'eligibilitydeterminations-detail',
        component: () => import('../components/eligibilitydeterminations/EligibilityDeterminationDetail.vue'),
        meta: { title: 'EligibilityDetermination Details' },
      },
      {
        path: 'eligibilitydeterminations/:id/edit',
        name: 'eligibilitydeterminations-edit',
        component: () => import('../components/eligibilitydeterminations/EligibilityDeterminationForm.vue'),
        meta: { title: 'Edit EligibilityDetermination' },
      },
      {
        path: 'eligibilityrules',
        name: 'eligibilityrules',
        component: () => import('../components/eligibilityrules/EligibilityRuleList.vue'),
        meta: { title: 'eligibilityrules' },
      },
      {
        path: 'eligibilityrules/new',
        name: 'eligibilityrules-create',
        component: () => import('../components/eligibilityrules/EligibilityRuleForm.vue'),
        meta: { title: 'Create EligibilityRule' },
      },
      {
        path: 'eligibilityrules/:id',
        name: 'eligibilityrules-detail',
        component: () => import('../components/eligibilityrules/EligibilityRuleDetail.vue'),
        meta: { title: 'EligibilityRule Details' },
      },
      {
        path: 'eligibilityrules/:id/edit',
        name: 'eligibilityrules-edit',
        component: () => import('../components/eligibilityrules/EligibilityRuleForm.vue'),
        meta: { title: 'Edit EligibilityRule' },
      },
      {
        path: 'intakeapplications',
        name: 'intakeapplications',
        component: () => import('../components/intakeapplications/IntakeApplicationList.vue'),
        meta: { title: 'intakeapplications' },
      },
      {
        path: 'intakeapplications/new',
        name: 'intakeapplications-create',
        component: () => import('../components/intakeapplications/IntakeApplicationForm.vue'),
        meta: { title: 'Create IntakeApplication' },
      },
      {
        path: 'intakeapplications/:id',
        name: 'intakeapplications-detail',
        component: () => import('../components/intakeapplications/IntakeApplicationDetail.vue'),
        meta: { title: 'IntakeApplication Details' },
      },
      {
        path: 'intakeapplications/:id/edit',
        name: 'intakeapplications-edit',
        component: () => import('../components/intakeapplications/IntakeApplicationForm.vue'),
        meta: { title: 'Edit IntakeApplication' },
      },
      {
        path: 'programs',
        name: 'programs',
        component: () => import('../components/programs/ProgramList.vue'),
        meta: { title: 'programs' },
      },
      {
        path: 'programs/new',
        name: 'programs-create',
        component: () => import('../components/programs/ProgramForm.vue'),
        meta: { title: 'Create Program' },
      },
      {
        path: 'programs/:id',
        name: 'programs-detail',
        component: () => import('../components/programs/ProgramDetail.vue'),
        meta: { title: 'Program Details' },
      },
      {
        path: 'programs/:id/edit',
        name: 'programs-edit',
        component: () => import('../components/programs/ProgramForm.vue'),
        meta: { title: 'Edit Program' },
      },
      {
        path: 'survivorhouseholds',
        name: 'survivorhouseholds',
        component: () => import('../components/survivorhouseholds/SurvivorHouseholdList.vue'),
        meta: { title: 'survivorhouseholds' },
      },
      {
        path: 'survivorhouseholds/new',
        name: 'survivorhouseholds-create',
        component: () => import('../components/survivorhouseholds/SurvivorHouseholdForm.vue'),
        meta: { title: 'Create SurvivorHousehold' },
      },
      {
        path: 'survivorhouseholds/:id',
        name: 'survivorhouseholds-detail',
        component: () => import('../components/survivorhouseholds/SurvivorHouseholdDetail.vue'),
        meta: { title: 'SurvivorHousehold Details' },
      },
      {
        path: 'survivorhouseholds/:id/edit',
        name: 'survivorhouseholds-edit',
        component: () => import('../components/survivorhouseholds/SurvivorHouseholdForm.vue'),
        meta: { title: 'Edit SurvivorHousehold' },
      },
      {
        path: 'survivors',
        name: 'survivors',
        component: () => import('../components/survivors/SurvivorList.vue'),
        meta: { title: 'survivors' },
      },
      {
        path: 'survivors/new',
        name: 'survivors-create',
        component: () => import('../components/survivors/SurvivorForm.vue'),
        meta: { title: 'Create Survivor' },
      },
      {
        path: 'survivors/:id',
        name: 'survivors-detail',
        component: () => import('../components/survivors/SurvivorDetail.vue'),
        meta: { title: 'Survivor Details' },
      },
      {
        path: 'survivors/:id/edit',
        name: 'survivors-edit',
        component: () => import('../components/survivors/SurvivorForm.vue'),
        meta: { title: 'Edit Survivor' },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Auth guard
router.beforeEach((to, from, next) => {
  const { isAuthenticated } = useAuth();

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    console.warn('Not authenticated - redirecting to login');
    // In production, redirect to login page
    // next({ name: 'login' });
    next(); // Allow for now with stub auth
  } else {
    next();
  }
});

export default router;
