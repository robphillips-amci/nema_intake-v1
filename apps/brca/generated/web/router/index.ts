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
        path: 'applications',
        name: 'applications',
        component: () => import('../components/applications/ApplicationList.vue'),
        meta: { title: 'applications' },
      },
      {
        path: 'applications/new',
        name: 'applications-create',
        component: () => import('../components/applications/ApplicationForm.vue'),
        meta: { title: 'Create Application' },
      },
      {
        path: 'applications/:id',
        name: 'applications-detail',
        component: () => import('../components/applications/ApplicationDetail.vue'),
        meta: { title: 'Application Details' },
      },
      {
        path: 'applications/:id/edit',
        name: 'applications-edit',
        component: () => import('../components/applications/ApplicationForm.vue'),
        meta: { title: 'Edit Application' },
      },
      {
        path: 'childcareenrollments',
        name: 'childcareenrollments',
        component: () => import('../components/childcareenrollments/ChildcareEnrollmentList.vue'),
        meta: { title: 'childcareenrollments' },
      },
      {
        path: 'childcareenrollments/new',
        name: 'childcareenrollments-create',
        component: () => import('../components/childcareenrollments/ChildcareEnrollmentForm.vue'),
        meta: { title: 'Create ChildcareEnrollment' },
      },
      {
        path: 'childcareenrollments/:id',
        name: 'childcareenrollments-detail',
        component: () => import('../components/childcareenrollments/ChildcareEnrollmentDetail.vue'),
        meta: { title: 'ChildcareEnrollment Details' },
      },
      {
        path: 'childcareenrollments/:id/edit',
        name: 'childcareenrollments-edit',
        component: () => import('../components/childcareenrollments/ChildcareEnrollmentForm.vue'),
        meta: { title: 'Edit ChildcareEnrollment' },
      },
      {
        path: 'documents',
        name: 'documents',
        component: () => import('../components/documents/DocumentList.vue'),
        meta: { title: 'documents' },
      },
      {
        path: 'documents/new',
        name: 'documents-create',
        component: () => import('../components/documents/DocumentForm.vue'),
        meta: { title: 'Create Document' },
      },
      {
        path: 'documents/:id',
        name: 'documents-detail',
        component: () => import('../components/documents/DocumentDetail.vue'),
        meta: { title: 'Document Details' },
      },
      {
        path: 'documents/:id/edit',
        name: 'documents-edit',
        component: () => import('../components/documents/DocumentForm.vue'),
        meta: { title: 'Edit Document' },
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
        path: 'enrollments',
        name: 'enrollments',
        component: () => import('../components/enrollments/EnrollmentList.vue'),
        meta: { title: 'enrollments' },
      },
      {
        path: 'enrollments/new',
        name: 'enrollments-create',
        component: () => import('../components/enrollments/EnrollmentForm.vue'),
        meta: { title: 'Create Enrollment' },
      },
      {
        path: 'enrollments/:id',
        name: 'enrollments-detail',
        component: () => import('../components/enrollments/EnrollmentDetail.vue'),
        meta: { title: 'Enrollment Details' },
      },
      {
        path: 'enrollments/:id/edit',
        name: 'enrollments-edit',
        component: () => import('../components/enrollments/EnrollmentForm.vue'),
        meta: { title: 'Edit Enrollment' },
      },
      {
        path: 'familycases',
        name: 'familycases',
        component: () => import('../components/familycases/FamilyCaseList.vue'),
        meta: { title: 'familycases' },
      },
      {
        path: 'familycases/new',
        name: 'familycases-create',
        component: () => import('../components/familycases/FamilyCaseForm.vue'),
        meta: { title: 'Create FamilyCase' },
      },
      {
        path: 'familycases/:id',
        name: 'familycases-detail',
        component: () => import('../components/familycases/FamilyCaseDetail.vue'),
        meta: { title: 'FamilyCase Details' },
      },
      {
        path: 'familycases/:id/edit',
        name: 'familycases-edit',
        component: () => import('../components/familycases/FamilyCaseForm.vue'),
        meta: { title: 'Edit FamilyCase' },
      },
      {
        path: 'households',
        name: 'households',
        component: () => import('../components/households/HouseholdList.vue'),
        meta: { title: 'households' },
      },
      {
        path: 'households/new',
        name: 'households-create',
        component: () => import('../components/households/HouseholdForm.vue'),
        meta: { title: 'Create Household' },
      },
      {
        path: 'households/:id',
        name: 'households-detail',
        component: () => import('../components/households/HouseholdDetail.vue'),
        meta: { title: 'Household Details' },
      },
      {
        path: 'households/:id/edit',
        name: 'households-edit',
        component: () => import('../components/households/HouseholdForm.vue'),
        meta: { title: 'Edit Household' },
      },
      {
        path: 'people',
        name: 'people',
        component: () => import('../components/people/PersonList.vue'),
        meta: { title: 'people' },
      },
      {
        path: 'people/new',
        name: 'people-create',
        component: () => import('../components/people/PersonForm.vue'),
        meta: { title: 'Create Person' },
      },
      {
        path: 'people/:id',
        name: 'people-detail',
        component: () => import('../components/people/PersonDetail.vue'),
        meta: { title: 'Person Details' },
      },
      {
        path: 'people/:id/edit',
        name: 'people-edit',
        component: () => import('../components/people/PersonForm.vue'),
        meta: { title: 'Edit Person' },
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
        path: 'referrals',
        name: 'referrals',
        component: () => import('../components/referrals/ReferralList.vue'),
        meta: { title: 'referrals' },
      },
      {
        path: 'referrals/new',
        name: 'referrals-create',
        component: () => import('../components/referrals/ReferralForm.vue'),
        meta: { title: 'Create Referral' },
      },
      {
        path: 'referrals/:id',
        name: 'referrals-detail',
        component: () => import('../components/referrals/ReferralDetail.vue'),
        meta: { title: 'Referral Details' },
      },
      {
        path: 'referrals/:id/edit',
        name: 'referrals-edit',
        component: () => import('../components/referrals/ReferralForm.vue'),
        meta: { title: 'Edit Referral' },
      },
      {
        path: 'services',
        name: 'services',
        component: () => import('../components/services/ServiceList.vue'),
        meta: { title: 'services' },
      },
      {
        path: 'services/new',
        name: 'services-create',
        component: () => import('../components/services/ServiceForm.vue'),
        meta: { title: 'Create Service' },
      },
      {
        path: 'services/:id',
        name: 'services-detail',
        component: () => import('../components/services/ServiceDetail.vue'),
        meta: { title: 'Service Details' },
      },
      {
        path: 'services/:id/edit',
        name: 'services-edit',
        component: () => import('../components/services/ServiceForm.vue'),
        meta: { title: 'Edit Service' },
      },
      {
        path: 'tasks',
        name: 'tasks',
        component: () => import('../components/tasks/TaskList.vue'),
        meta: { title: 'tasks' },
      },
      {
        path: 'tasks/new',
        name: 'tasks-create',
        component: () => import('../components/tasks/TaskForm.vue'),
        meta: { title: 'Create Task' },
      },
      {
        path: 'tasks/:id',
        name: 'tasks-detail',
        component: () => import('../components/tasks/TaskDetail.vue'),
        meta: { title: 'Task Details' },
      },
      {
        path: 'tasks/:id/edit',
        name: 'tasks-edit',
        component: () => import('../components/tasks/TaskForm.vue'),
        meta: { title: 'Edit Task' },
      },
      {
        path: 'volunteers',
        name: 'volunteers',
        component: () => import('../components/volunteers/VolunteerList.vue'),
        meta: { title: 'volunteers' },
      },
      {
        path: 'volunteers/new',
        name: 'volunteers-create',
        component: () => import('../components/volunteers/VolunteerForm.vue'),
        meta: { title: 'Create Volunteer' },
      },
      {
        path: 'volunteers/:id',
        name: 'volunteers-detail',
        component: () => import('../components/volunteers/VolunteerDetail.vue'),
        meta: { title: 'Volunteer Details' },
      },
      {
        path: 'volunteers/:id/edit',
        name: 'volunteers-edit',
        component: () => import('../components/volunteers/VolunteerForm.vue'),
        meta: { title: 'Edit Volunteer' },
      },
      {
        path: 'weatherizationprojects',
        name: 'weatherizationprojects',
        component: () => import('../components/weatherizationprojects/WeatherizationProjectList.vue'),
        meta: { title: 'weatherizationprojects' },
      },
      {
        path: 'weatherizationprojects/new',
        name: 'weatherizationprojects-create',
        component: () => import('../components/weatherizationprojects/WeatherizationProjectForm.vue'),
        meta: { title: 'Create WeatherizationProject' },
      },
      {
        path: 'weatherizationprojects/:id',
        name: 'weatherizationprojects-detail',
        component: () => import('../components/weatherizationprojects/WeatherizationProjectDetail.vue'),
        meta: { title: 'WeatherizationProject Details' },
      },
      {
        path: 'weatherizationprojects/:id/edit',
        name: 'weatherizationprojects-edit',
        component: () => import('../components/weatherizationprojects/WeatherizationProjectForm.vue'),
        meta: { title: 'Edit WeatherizationProject' },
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
