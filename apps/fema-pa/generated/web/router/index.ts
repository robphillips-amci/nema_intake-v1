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
        path: 'costlineitems',
        name: 'costlineitems',
        component: () => import('../components/costlineitems/CostLineItemList.vue'),
        meta: { title: 'costlineitems' },
      },
      {
        path: 'costlineitems/new',
        name: 'costlineitems-create',
        component: () => import('../components/costlineitems/CostLineItemForm.vue'),
        meta: { title: 'Create CostLineItem' },
      },
      {
        path: 'costlineitems/:id',
        name: 'costlineitems-detail',
        component: () => import('../components/costlineitems/CostLineItemDetail.vue'),
        meta: { title: 'CostLineItem Details' },
      },
      {
        path: 'costlineitems/:id/edit',
        name: 'costlineitems-edit',
        component: () => import('../components/costlineitems/CostLineItemForm.vue'),
        meta: { title: 'Edit CostLineItem' },
      },
      {
        path: 'damageassessments',
        name: 'damageassessments',
        component: () => import('../components/damageassessments/DamageAssessmentList.vue'),
        meta: { title: 'damageassessments' },
      },
      {
        path: 'damageassessments/new',
        name: 'damageassessments-create',
        component: () => import('../components/damageassessments/DamageAssessmentForm.vue'),
        meta: { title: 'Create DamageAssessment' },
      },
      {
        path: 'damageassessments/:id',
        name: 'damageassessments-detail',
        component: () => import('../components/damageassessments/DamageAssessmentDetail.vue'),
        meta: { title: 'DamageAssessment Details' },
      },
      {
        path: 'damageassessments/:id/edit',
        name: 'damageassessments-edit',
        component: () => import('../components/damageassessments/DamageAssessmentForm.vue'),
        meta: { title: 'Edit DamageAssessment' },
      },
      {
        path: 'documentations',
        name: 'documentations',
        component: () => import('../components/documentations/DocumentationList.vue'),
        meta: { title: 'documentations' },
      },
      {
        path: 'documentations/new',
        name: 'documentations-create',
        component: () => import('../components/documentations/DocumentationForm.vue'),
        meta: { title: 'Create Documentation' },
      },
      {
        path: 'documentations/:id',
        name: 'documentations-detail',
        component: () => import('../components/documentations/DocumentationDetail.vue'),
        meta: { title: 'Documentation Details' },
      },
      {
        path: 'documentations/:id/edit',
        name: 'documentations-edit',
        component: () => import('../components/documentations/DocumentationForm.vue'),
        meta: { title: 'Edit Documentation' },
      },
      {
        path: 'equipment',
        name: 'equipment',
        component: () => import('../components/equipment/EquipmentList.vue'),
        meta: { title: 'equipment' },
      },
      {
        path: 'equipment/new',
        name: 'equipment-create',
        component: () => import('../components/equipment/EquipmentForm.vue'),
        meta: { title: 'Create Equipment' },
      },
      {
        path: 'equipment/:id',
        name: 'equipment-detail',
        component: () => import('../components/equipment/EquipmentDetail.vue'),
        meta: { title: 'Equipment Details' },
      },
      {
        path: 'equipment/:id/edit',
        name: 'equipment-edit',
        component: () => import('../components/equipment/EquipmentForm.vue'),
        meta: { title: 'Edit Equipment' },
      },
      {
        path: 'facilities',
        name: 'facilities',
        component: () => import('../components/facilities/FacilityList.vue'),
        meta: { title: 'facilities' },
      },
      {
        path: 'facilities/new',
        name: 'facilities-create',
        component: () => import('../components/facilities/FacilityForm.vue'),
        meta: { title: 'Create Facility' },
      },
      {
        path: 'facilities/:id',
        name: 'facilities-detail',
        component: () => import('../components/facilities/FacilityDetail.vue'),
        meta: { title: 'Facility Details' },
      },
      {
        path: 'facilities/:id/edit',
        name: 'facilities-edit',
        component: () => import('../components/facilities/FacilityForm.vue'),
        meta: { title: 'Edit Facility' },
      },
      {
        path: 'mutualaidagreements',
        name: 'mutualaidagreements',
        component: () => import('../components/mutualaidagreements/MutualAidAgreementList.vue'),
        meta: { title: 'mutualaidagreements' },
      },
      {
        path: 'mutualaidagreements/new',
        name: 'mutualaidagreements-create',
        component: () => import('../components/mutualaidagreements/MutualAidAgreementForm.vue'),
        meta: { title: 'Create MutualAidAgreement' },
      },
      {
        path: 'mutualaidagreements/:id',
        name: 'mutualaidagreements-detail',
        component: () => import('../components/mutualaidagreements/MutualAidAgreementDetail.vue'),
        meta: { title: 'MutualAidAgreement Details' },
      },
      {
        path: 'mutualaidagreements/:id/edit',
        name: 'mutualaidagreements-edit',
        component: () => import('../components/mutualaidagreements/MutualAidAgreementForm.vue'),
        meta: { title: 'Edit MutualAidAgreement' },
      },
      {
        path: 'personnel',
        name: 'personnel',
        component: () => import('../components/personnel/PersonnelList.vue'),
        meta: { title: 'personnel' },
      },
      {
        path: 'personnel/new',
        name: 'personnel-create',
        component: () => import('../components/personnel/PersonnelForm.vue'),
        meta: { title: 'Create Personnel' },
      },
      {
        path: 'personnel/:id',
        name: 'personnel-detail',
        component: () => import('../components/personnel/PersonnelDetail.vue'),
        meta: { title: 'Personnel Details' },
      },
      {
        path: 'personnel/:id/edit',
        name: 'personnel-edit',
        component: () => import('../components/personnel/PersonnelForm.vue'),
        meta: { title: 'Edit Personnel' },
      },
      {
        path: 'policies',
        name: 'policies',
        component: () => import('../components/policies/PolicyList.vue'),
        meta: { title: 'policies' },
      },
      {
        path: 'policies/new',
        name: 'policies-create',
        component: () => import('../components/policies/PolicyForm.vue'),
        meta: { title: 'Create Policy' },
      },
      {
        path: 'policies/:id',
        name: 'policies-detail',
        component: () => import('../components/policies/PolicyDetail.vue'),
        meta: { title: 'Policy Details' },
      },
      {
        path: 'policies/:id/edit',
        name: 'policies-edit',
        component: () => import('../components/policies/PolicyForm.vue'),
        meta: { title: 'Edit Policy' },
      },
      {
        path: 'projectworksheets',
        name: 'projectworksheets',
        component: () => import('../components/projectworksheets/ProjectWorksheetList.vue'),
        meta: { title: 'projectworksheets' },
      },
      {
        path: 'projectworksheets/new',
        name: 'projectworksheets-create',
        component: () => import('../components/projectworksheets/ProjectWorksheetForm.vue'),
        meta: { title: 'Create ProjectWorksheet' },
      },
      {
        path: 'projectworksheets/:id',
        name: 'projectworksheets-detail',
        component: () => import('../components/projectworksheets/ProjectWorksheetDetail.vue'),
        meta: { title: 'ProjectWorksheet Details' },
      },
      {
        path: 'projectworksheets/:id/edit',
        name: 'projectworksheets-edit',
        component: () => import('../components/projectworksheets/ProjectWorksheetForm.vue'),
        meta: { title: 'Edit ProjectWorksheet' },
      },
      {
        path: 'specialconsiderations',
        name: 'specialconsiderations',
        component: () => import('../components/specialconsiderations/SpecialConsiderationList.vue'),
        meta: { title: 'specialconsiderations' },
      },
      {
        path: 'specialconsiderations/new',
        name: 'specialconsiderations-create',
        component: () => import('../components/specialconsiderations/SpecialConsiderationForm.vue'),
        meta: { title: 'Create SpecialConsideration' },
      },
      {
        path: 'specialconsiderations/:id',
        name: 'specialconsiderations-detail',
        component: () => import('../components/specialconsiderations/SpecialConsiderationDetail.vue'),
        meta: { title: 'SpecialConsideration Details' },
      },
      {
        path: 'specialconsiderations/:id/edit',
        name: 'specialconsiderations-edit',
        component: () => import('../components/specialconsiderations/SpecialConsiderationForm.vue'),
        meta: { title: 'Edit SpecialConsideration' },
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
