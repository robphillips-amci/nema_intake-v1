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
        path: 'documentversions',
        name: 'documentversions',
        component: () => import('../components/documentversions/DocumentVersionList.vue'),
        meta: { title: 'documentversions' },
      },
      {
        path: 'documentversions/new',
        name: 'documentversions-create',
        component: () => import('../components/documentversions/DocumentVersionForm.vue'),
        meta: { title: 'Create DocumentVersion' },
      },
      {
        path: 'documentversions/:id',
        name: 'documentversions-detail',
        component: () => import('../components/documentversions/DocumentVersionDetail.vue'),
        meta: { title: 'DocumentVersion Details' },
      },
      {
        path: 'documentversions/:id/edit',
        name: 'documentversions-edit',
        component: () => import('../components/documentversions/DocumentVersionForm.vue'),
        meta: { title: 'Edit DocumentVersion' },
      },
      {
        path: 'incidents',
        name: 'incidents',
        component: () => import('../components/incidents/IncidentList.vue'),
        meta: { title: 'incidents' },
      },
      {
        path: 'incidents/new',
        name: 'incidents-create',
        component: () => import('../components/incidents/IncidentForm.vue'),
        meta: { title: 'Create Incident' },
      },
      {
        path: 'incidents/:id',
        name: 'incidents-detail',
        component: () => import('../components/incidents/IncidentDetail.vue'),
        meta: { title: 'Incident Details' },
      },
      {
        path: 'incidents/:id/edit',
        name: 'incidents-edit',
        component: () => import('../components/incidents/IncidentForm.vue'),
        meta: { title: 'Edit Incident' },
      },
      {
        path: 'incidentupdates',
        name: 'incidentupdates',
        component: () => import('../components/incidentupdates/IncidentUpdateList.vue'),
        meta: { title: 'incidentupdates' },
      },
      {
        path: 'incidentupdates/new',
        name: 'incidentupdates-create',
        component: () => import('../components/incidentupdates/IncidentUpdateForm.vue'),
        meta: { title: 'Create IncidentUpdate' },
      },
      {
        path: 'incidentupdates/:id',
        name: 'incidentupdates-detail',
        component: () => import('../components/incidentupdates/IncidentUpdateDetail.vue'),
        meta: { title: 'IncidentUpdate Details' },
      },
      {
        path: 'incidentupdates/:id/edit',
        name: 'incidentupdates-edit',
        component: () => import('../components/incidentupdates/IncidentUpdateForm.vue'),
        meta: { title: 'Edit IncidentUpdate' },
      },
      {
        path: 'locations',
        name: 'locations',
        component: () => import('../components/locations/LocationList.vue'),
        meta: { title: 'locations' },
      },
      {
        path: 'locations/new',
        name: 'locations-create',
        component: () => import('../components/locations/LocationForm.vue'),
        meta: { title: 'Create Location' },
      },
      {
        path: 'locations/:id',
        name: 'locations-detail',
        component: () => import('../components/locations/LocationDetail.vue'),
        meta: { title: 'Location Details' },
      },
      {
        path: 'locations/:id/edit',
        name: 'locations-edit',
        component: () => import('../components/locations/LocationForm.vue'),
        meta: { title: 'Edit Location' },
      },
      {
        path: 'resources',
        name: 'resources',
        component: () => import('../components/resources/ResourceList.vue'),
        meta: { title: 'resources' },
      },
      {
        path: 'resources/new',
        name: 'resources-create',
        component: () => import('../components/resources/ResourceForm.vue'),
        meta: { title: 'Create Resource' },
      },
      {
        path: 'resources/:id',
        name: 'resources-detail',
        component: () => import('../components/resources/ResourceDetail.vue'),
        meta: { title: 'Resource Details' },
      },
      {
        path: 'resources/:id/edit',
        name: 'resources-edit',
        component: () => import('../components/resources/ResourceForm.vue'),
        meta: { title: 'Edit Resource' },
      },
      {
        path: 'responders',
        name: 'responders',
        component: () => import('../components/responders/ResponderList.vue'),
        meta: { title: 'responders' },
      },
      {
        path: 'responders/new',
        name: 'responders-create',
        component: () => import('../components/responders/ResponderForm.vue'),
        meta: { title: 'Create Responder' },
      },
      {
        path: 'responders/:id',
        name: 'responders-detail',
        component: () => import('../components/responders/ResponderDetail.vue'),
        meta: { title: 'Responder Details' },
      },
      {
        path: 'responders/:id/edit',
        name: 'responders-edit',
        component: () => import('../components/responders/ResponderForm.vue'),
        meta: { title: 'Edit Responder' },
      },
      {
        path: 'teams',
        name: 'teams',
        component: () => import('../components/teams/TeamList.vue'),
        meta: { title: 'teams' },
      },
      {
        path: 'teams/new',
        name: 'teams-create',
        component: () => import('../components/teams/TeamForm.vue'),
        meta: { title: 'Create Team' },
      },
      {
        path: 'teams/:id',
        name: 'teams-detail',
        component: () => import('../components/teams/TeamDetail.vue'),
        meta: { title: 'Team Details' },
      },
      {
        path: 'teams/:id/edit',
        name: 'teams-edit',
        component: () => import('../components/teams/TeamForm.vue'),
        meta: { title: 'Edit Team' },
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
