import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import Dashboard from './views/Dashboard.vue'
import ManifestsView from './views/ManifestsView.vue'
import PatternLibraryView from './views/PatternLibraryView.vue'
import ReviewsView from './views/ReviewsView.vue'
import ReviewDetailView from './views/ReviewDetailView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/manifests',
    name: 'Manifests',
    component: ManifestsView
  },
  {
    path: '/patterns',
    name: 'PatternLibrary',
    component: PatternLibraryView
  },
  {
    path: '/reviews',
    name: 'Reviews',
    component: ReviewsView
  },
  {
    path: '/reviews/:pipelineId',
    name: 'ReviewDetail',
    component: ReviewDetailView,
    props: true
  }
]

const router = createRouter({
  history: createWebHistory('/'),
  routes
})

export default router
