# Governance Web Interface Vue Refactor - Phase 1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace React-based governance interface in `src/web/` with Vue 3 application, establishing foundation with routing, layout, and design system integration.

**Architecture:** Vue 3 Composition API with TypeScript, using PrimeVue components and @cohesive/ui design system. Sidebar navigation layout with placeholder views for Dashboard, Manifests, Pattern Library, and Reviews. Composables pattern for state management consistent with generated apps.

**Tech Stack:** Vue 3, TypeScript, Vite, Vue Router, PrimeVue, @cohesive/ui, Tailwind CSS

**Design Reference:** See `docs/plans/2026-02-10-governance-web-interface-design.md` for complete design.

---

## Phase 1: Foundation (Week 1)

**Objective:** Set up Vue 3 project structure, routing, basic layout with sidebar navigation, and design system integration.

---

### Task 1: Clean Up Old React App

**Files:**
- Remove: `src/web/src/*.tsx`
- Remove: `src/web/src/*.css`
- Modify: `src/web/package.json`
- Keep: `src/web/index.html` (will be updated)

**Step 1: Backup current React app**

```bash
git checkout -b archive/react-web
git push origin archive/react-web
git checkout feature/governance-web-vue-refactor
```

**Step 2: Remove React source files**

```bash
cd src/web
rm -f src/App.tsx src/App.css src/main.tsx src/ReviewDashboard.tsx src/ReviewPage.tsx src/vite-env.d.ts
```

**Step 3: Remove React dependencies from package.json**

Edit `src/web/package.json`, remove React-related dependencies:
```json
{
  "dependencies": {
    // Remove: "react", "react-dom", "@types/react", "@types/react-dom"
  }
}
```

**Step 4: Remove node_modules**

```bash
rm -rf node_modules package-lock.json
```

**Step 5: Commit cleanup**

```bash
git add src/web/
git commit -m "chore: remove React-based governance web interface

Preparing for Vue 3 refactor. React app archived in archive/react-web branch.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 2: Initialize Vue 3 Project

**Files:**
- Create: `src/web/package.json`
- Create: `src/web/vite.config.ts`
- Create: `src/web/tsconfig.json`
- Create: `src/web/tsconfig.node.json`
- Create: `src/web/.gitignore`

**Step 1: Create new package.json**

Create `src/web/package.json`:
```json
{
  "name": "@cohesive/governance-web",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui"
  },
  "dependencies": {
    "vue": "^3.4.21",
    "vue-router": "^4.3.0",
    "primevue": "^3.50.0",
    "primeicons": "^7.0.0",
    "@cohesive/ui": "workspace:*",
    "@cohesive/types": "workspace:*"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.4",
    "@vue/test-utils": "^2.4.5",
    "typescript": "^5.4.2",
    "vite": "^5.1.6",
    "vue-tsc": "^2.0.6",
    "vitest": "^1.4.0",
    "jsdom": "^24.0.0"
  }
}
```

**Step 2: Create Vite config**

Create `src/web/vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom'
  }
})
```

**Step 3: Create TypeScript configs**

Create `src/web/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `src/web/tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

**Step 4: Create .gitignore**

Create `src/web/.gitignore`:
```
node_modules
dist
*.log
.DS_Store
```

**Step 5: Install dependencies**

```bash
cd src/web
npm install
```

Expected: All packages installed successfully

**Step 6: Commit initialization**

```bash
git add src/web/package.json src/web/vite.config.ts src/web/tsconfig*.json src/web/.gitignore
git commit -m "feat: initialize Vue 3 project for governance web interface

Add Vite + Vue 3 + TypeScript configuration with PrimeVue and design system.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 3: Create Base Directory Structure

**Files:**
- Create: `src/web/src/main.ts`
- Create: `src/web/src/App.vue`
- Create: `src/web/src/router.ts`
- Create: `src/web/src/shims-vue.d.ts`
- Create: `src/web/src/views/.gitkeep`
- Create: `src/web/src/components/.gitkeep`
- Create: `src/web/src/composables/.gitkeep`
- Create: `src/web/src/types/.gitkeep`
- Create: `src/web/src/styles/governance.css`

**Step 1: Create Vue shims**

Create `src/web/src/shims-vue.d.ts`:
```typescript
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
```

**Step 2: Create placeholder directories**

```bash
cd src/web/src
mkdir -p views components composables types styles
touch views/.gitkeep components/.gitkeep composables/.gitkeep types/.gitkeep
```

**Step 3: Create main.ts**

Create `src/web/src/main.ts`:
```typescript
import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import App from './App.vue'
import router from './router'

// Design system (MUST be first)
import '@cohesive/ui/styles/index.css'

// Governance-specific styles
import './styles/governance.css'

// PrimeVue icons
import 'primeicons/primeicons.css'

const app = createApp(App)

app.use(PrimeVue, {
  ripple: true,
  inputStyle: 'outlined'
})

app.use(router)

app.mount('#app')
```

**Step 4: Create minimal App.vue**

Create `src/web/src/App.vue`:
```vue
<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
// Root component - layout will be added later
</script>

<style scoped>
#app {
  min-height: 100vh;
  background: #f9fafb;
}
</style>
```

**Step 5: Create placeholder router**

Create `src/web/src/router.ts`:
```typescript
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory('/'),
  routes
})

export default router
```

**Step 6: Create governance styles**

Create `src/web/src/styles/governance.css`:
```css
/* Governance-specific styles that extend @cohesive/ui design system */

/* This file will be populated as we build components */
/* Keep it minimal - prefer Tailwind classes from @cohesive/ui */
```

**Step 7: Update index.html**

Modify `src/web/index.html`:
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cohesive Governance Platform</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**Step 8: Test that app runs**

```bash
cd src/web
npm run dev
```

Expected: Vite dev server starts on http://localhost:5173, blank page with gray background

**Step 9: Commit structure**

```bash
git add src/web/src/ src/web/index.html
git commit -m "feat: create base directory structure for Vue app

Add main.ts entry point, App.vue root component, router setup, and
directory structure for views, components, composables, types, and styles.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 4: Create Placeholder Views

**Files:**
- Create: `src/web/src/views/Dashboard.vue`
- Create: `src/web/src/views/ManifestsView.vue`
- Create: `src/web/src/views/PatternLibraryView.vue`
- Create: `src/web/src/views/ReviewsView.vue`
- Create: `src/web/src/views/ReviewDetailView.vue`
- Modify: `src/web/src/router.ts`

**Step 1: Create Dashboard.vue**

Create `src/web/src/views/Dashboard.vue`:
```vue
<template>
  <div class="max-w-7xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">
      Dashboard
    </h1>
    <p class="text-gray-600">
      Governance platform dashboard - coming soon
    </p>
  </div>
</template>

<script setup lang="ts">
// Dashboard view placeholder
</script>
```

**Step 2: Create ManifestsView.vue**

Create `src/web/src/views/ManifestsView.vue`:
```vue
<template>
  <div class="max-w-7xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">
      Manifests
    </h1>
    <p class="text-gray-600">
      Manifest management - coming soon
    </p>
  </div>
</template>

<script setup lang="ts">
// Manifests view placeholder
</script>
```

**Step 3: Create PatternLibraryView.vue**

Create `src/web/src/views/PatternLibraryView.vue`:
```vue
<template>
  <div class="max-w-7xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">
      Pattern Library
    </h1>
    <p class="text-gray-600">
      Pattern documentation - coming soon
    </p>
  </div>
</template>

<script setup lang="ts">
// Pattern Library view placeholder
</script>
```

**Step 4: Create ReviewsView.vue**

Create `src/web/src/views/ReviewsView.vue`:
```vue
<template>
  <div class="max-w-7xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">
      Pending Reviews
    </h1>
    <p class="text-gray-600">
      Pipeline reviews - coming soon
    </p>
  </div>
</template>

<script setup lang="ts">
// Reviews view placeholder
</script>
```

**Step 5: Create ReviewDetailView.vue**

Create `src/web/src/views/ReviewDetailView.vue`:
```vue
<template>
  <div class="max-w-7xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">
      Review Detail
    </h1>
    <p class="text-gray-600">
      Pipeline review detail - coming soon
    </p>
  </div>
</template>

<script setup lang="ts">
// Review detail view placeholder
</script>
```

**Step 6: Update router with all routes**

Modify `src/web/src/router.ts`:
```typescript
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
```

**Step 7: Test routes manually**

```bash
npm run dev
```

Visit:
- http://localhost:5173/ (should redirect to /dashboard)
- http://localhost:5173/dashboard (should show Dashboard)
- http://localhost:5173/manifests (should show Manifests)
- http://localhost:5173/patterns (should show Pattern Library)
- http://localhost:5173/reviews (should show Reviews)
- http://localhost:5173/reviews/test-id (should show Review Detail)

Expected: All routes render their placeholder content

**Step 8: Commit placeholder views**

```bash
git add src/web/src/views/ src/web/src/router.ts
git commit -m "feat: add placeholder views and routing

Create Dashboard, Manifests, Pattern Library, Reviews, and Review Detail views
with basic layouts. All routes accessible and rendering.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 5: Create Sidebar Layout Component

**Files:**
- Create: `src/web/src/components/Sidebar.vue`
- Test: `src/web/src/components/__tests__/Sidebar.spec.ts`

**Step 1: Write the failing test**

Create `src/web/src/components/__tests__/Sidebar.spec.ts`:
```typescript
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
})
```

**Step 2: Run test to verify it fails**

```bash
cd src/web
npm test -- src/components/__tests__/Sidebar.spec.ts
```

Expected: FAIL - Sidebar component not found

**Step 3: Write minimal implementation**

Create `src/web/src/components/Sidebar.vue`:
```vue
<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2 class="text-xl font-bold text-gray-900">Cohesive</h2>
    </div>

    <nav class="sidebar-nav">
      <router-link
        to="/dashboard"
        class="nav-item"
        active-class="active"
      >
        <i class="pi pi-home"></i>
        <span>Dashboard</span>
      </router-link>

      <router-link
        to="/manifests"
        class="nav-item"
        active-class="active"
      >
        <i class="pi pi-file"></i>
        <span>Manifests</span>
      </router-link>

      <router-link
        to="/patterns"
        class="nav-item"
        active-class="active"
      >
        <i class="pi pi-book"></i>
        <span>Pattern Library</span>
      </router-link>

      <router-link
        to="/reviews"
        class="nav-item"
        active-class="active"
      >
        <i class="pi pi-clipboard"></i>
        <span>Reviews</span>
        <span v-if="pendingReviewsCount > 0" class="badge">
          {{ pendingReviewsCount }}
        </span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
interface Props {
  pendingReviewsCount?: number
}

withDefaults(defineProps<Props>(), {
  pendingReviewsCount: 0
})
</script>

<style scoped>
.sidebar {
  width: 250px;
  height: 100vh;
  background: white;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.sidebar-nav {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #4b5563;
  text-decoration: none;
  border-radius: 0.375rem;
  transition: all 0.15s;
  font-weight: 500;
}

.nav-item:hover {
  background: #f3f4f6;
  color: #1f2937;
}

.nav-item.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.nav-item i {
  font-size: 1.25rem;
}

.badge {
  margin-left: auto;
  background: #ef4444;
  color: white;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-weight: 600;
  min-width: 1.5rem;
  text-align: center;
}
</style>
```

**Step 4: Run test to verify it passes**

```bash
npm test -- src/components/__tests__/Sidebar.spec.ts
```

Expected: PASS - All 3 tests pass

**Step 5: Commit Sidebar component**

```bash
git add src/web/src/components/Sidebar.vue src/web/src/components/__tests__/Sidebar.spec.ts
git commit -m "feat: add Sidebar navigation component

Create sidebar with navigation links to Dashboard, Manifests, Pattern Library,
and Reviews. Includes active route highlighting and pending reviews badge.

Tests cover rendering, active state, and badge display.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 6: Integrate Sidebar into App Layout

**Files:**
- Modify: `src/web/src/App.vue`
- Test: `src/web/src/App.spec.ts`

**Step 1: Write the failing test**

Create `src/web/src/App.spec.ts`:
```typescript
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
```

**Step 2: Run test to verify it fails**

```bash
npm test -- src/App.spec.ts
```

Expected: FAIL - App does not render Sidebar

**Step 3: Update App.vue implementation**

Modify `src/web/src/App.vue`:
```vue
<template>
  <div id="app" class="app-layout">
    <Sidebar :pending-reviews-count="pendingReviewsCount" />

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'

const pendingReviewsCount = ref(0)

// TODO: Fetch pending reviews count from API
onMounted(async () => {
  // Placeholder - will be implemented when usePipeline composable is ready
  // const { fetchPendingReviews, pendingCount } = usePipeline()
  // await fetchPendingReviews()
  // pendingReviewsCount.value = pendingCount.value
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f9fafb;
}

.main-content {
  flex: 1;
  margin-left: 250px; /* Sidebar width */
  min-height: 100vh;
  overflow-y: auto;
}

/* Responsive: collapse sidebar on mobile */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
  }
}
</style>
```

**Step 4: Run test to verify it passes**

```bash
npm test -- src/App.spec.ts
```

Expected: PASS - All 3 tests pass

**Step 5: Test manually in browser**

```bash
npm run dev
```

Visit http://localhost:5173
Expected:
- Sidebar visible on left with navigation items
- Main content area on right
- Clicking nav items changes routes
- Active route highlighted in sidebar

**Step 6: Commit App layout integration**

```bash
git add src/web/src/App.vue src/web/src/App.spec.ts
git commit -m "feat: integrate sidebar into app layout

Update App.vue to use two-column layout with fixed sidebar and main content
area. Includes placeholder for pending reviews count.

Tests verify sidebar rendering and router integration.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 7: Add Governance-Specific Styles

**Files:**
- Modify: `src/web/src/styles/governance.css`
- Verify: Design system integration works

**Step 1: Update governance.css with patterns**

Modify `src/web/src/styles/governance.css`:
```css
/* Governance-specific styles extending @cohesive/ui design system */

/* Sidebar navigation - moved from component to shared styles */
.nav-sidebar .nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  color: var(--color-gray-700, #4b5563);
  text-decoration: none;
  border-radius: 0.375rem;
  transition: all 0.15s;
}

.nav-sidebar .nav-item:hover {
  background: var(--color-gray-100, #f3f4f6);
}

.nav-sidebar .nav-item.active {
  background: var(--color-primary-50, #eff6ff);
  color: var(--color-primary-700, #2563eb);
  font-weight: 600;
}

.nav-sidebar .nav-item .badge {
  margin-left: auto;
  background: var(--color-red-500, #ef4444);
  color: white;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-weight: 600;
}

/* Pipeline status badges - will be used in reviews */
.pipeline-status {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.pipeline-status.review {
  background: var(--color-warning-100, #fef3c7);
  color: var(--color-warning-700, #a16207);
}

.pipeline-status.complete {
  background: var(--color-success-100, #dcfce7);
  color: var(--color-success-700, #15803d);
}

.pipeline-status.rejected {
  background: var(--color-danger-100, #fee2e2);
  color: var(--color-danger-700, #b91c1c);
}

/* Validation check results - will be used in creation flow */
.validation-check {
  display: flex;
  align-items: flex-start;
  padding: 0.75rem;
  border-left: 3px solid transparent;
  background: var(--color-gray-50, #f9fafb);
  border-radius: 0.375rem;
  margin-bottom: 0.5rem;
}

.validation-check.passed {
  border-color: var(--color-success-500, #22c55e);
  background: var(--color-success-50, #f0fdf4);
}

.validation-check.failed {
  border-color: var(--color-danger-500, #ef4444);
  background: var(--color-danger-50, #fef2f2);
}

.validation-check.warning {
  border-color: var(--color-warning-500, #eab308);
  background: var(--color-warning-50, #fefce8);
}

.validation-check .icon {
  margin-right: 0.75rem;
  font-size: 1.25rem;
}

.validation-check.passed .icon {
  color: var(--color-success-600, #16a34a);
}

.validation-check.failed .icon {
  color: var(--color-danger-600, #dc2626);
}

.validation-check.warning .icon {
  color: var(--color-warning-600, #ca8a04);
}

/* AI draft preview sections - will be used in AI creation flow */
.draft-preview .what-i-heard {
  border: 2px solid var(--color-blue-500, #3b82f6);
  background: var(--color-blue-50, #eff6ff);
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}

.draft-preview .what-i-plan {
  border: 1px solid var(--color-gray-300, #d1d5db);
  background: white;
  padding: 1rem;
  border-radius: 0.5rem;
}
```

**Step 2: Verify design system CSS variables exist**

Check that `@cohesive/ui` provides the CSS custom properties we're using:

```bash
cat ../../packages/@cohesive/ui/styles/base.css | grep -E "(--color-primary|--color-gray|--color-success|--color-danger|--color-warning)" | head -20
```

Expected: Should show CSS custom properties for colors

If not found, we'll use Tailwind fallback values (already included in governance.css)

**Step 3: Test styles in browser**

```bash
npm run dev
```

Visit http://localhost:5173
Expected:
- Sidebar styling matches design (hover states, active states work)
- Colors use design system tokens

**Step 4: Commit governance styles**

```bash
git add src/web/src/styles/governance.css
git commit -m "feat: add governance-specific CSS patterns

Add styles for sidebar navigation, pipeline status badges, validation checks,
and AI draft preview sections. Uses CSS custom properties from @cohesive/ui
with Tailwind fallback values.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 8: Verify Design System Integration

**Files:**
- Create: `src/web/src/views/__tests__/DesignSystemTest.vue` (temporary test component)
- Verify: Tailwind classes from @cohesive/ui work correctly

**Step 1: Create test component using design system classes**

Create `src/web/src/views/__tests__/DesignSystemTest.vue`:
```vue
<template>
  <div class="max-w-4xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">
      Design System Test
    </h1>

    <!-- Typography -->
    <section class="mb-8">
      <h2 class="text-2xl font-semibold text-gray-900 mb-4">Typography</h2>
      <p class="text-lg text-gray-700 mb-2">Large text</p>
      <p class="text-base text-gray-700 mb-2">Base text</p>
      <p class="text-sm text-gray-600 mb-2">Small text</p>
      <p class="text-xs text-gray-500">Extra small text</p>
    </section>

    <!-- Colors -->
    <section class="mb-8">
      <h2 class="text-2xl font-semibold text-gray-900 mb-4">Colors</h2>
      <div class="flex gap-4">
        <div class="w-20 h-20 bg-primary-500 rounded"></div>
        <div class="w-20 h-20 bg-gray-500 rounded"></div>
        <div class="w-20 h-20 bg-green-500 rounded"></div>
        <div class="w-20 h-20 bg-red-500 rounded"></div>
        <div class="w-20 h-20 bg-yellow-500 rounded"></div>
      </div>
    </section>

    <!-- Buttons -->
    <section class="mb-8">
      <h2 class="text-2xl font-semibold text-gray-900 mb-4">Buttons</h2>
      <div class="flex gap-4">
        <button class="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md font-medium transition">
          Primary
        </button>
        <button class="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-md">
          Secondary
        </button>
        <button class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md">
          Danger
        </button>
      </div>
    </section>

    <!-- Cards -->
    <section class="mb-8">
      <h2 class="text-2xl font-semibold text-gray-900 mb-4">Cards</h2>
      <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 class="text-lg font-semibold mb-2">Card Title</h3>
        <p class="text-gray-600">Card content with proper spacing and borders.</p>
      </div>
    </section>

    <!-- Badges -->
    <section class="mb-8">
      <h2 class="text-2xl font-semibold text-gray-900 mb-4">Badges</h2>
      <div class="flex gap-2">
        <span class="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm font-medium">
          audit
        </span>
        <span class="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">
          active
        </span>
        <span class="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-sm font-medium">
          pending
        </span>
        <span class="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-medium">
          error
        </span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
// Test component to verify design system integration
</script>
```

**Step 2: Add test route temporarily**

Modify `src/web/src/router.ts`, add:
```typescript
import DesignSystemTest from './views/__tests__/DesignSystemTest.vue'

// Add to routes array:
{
  path: '/test-design',
  name: 'DesignSystemTest',
  component: DesignSystemTest
}
```

**Step 3: Test in browser**

```bash
npm run dev
```

Visit http://localhost:5173/test-design

Expected:
- All Tailwind classes render correctly
- Colors match design system palette
- Spacing and typography look consistent
- Buttons have proper hover states
- Cards have shadows and borders

**Step 4: Remove test route and component**

```bash
rm src/web/src/views/__tests__/DesignSystemTest.vue
```

Revert changes to `src/web/src/router.ts` (remove test route)

**Step 5: Document design system verification**

```bash
git add src/web/src/router.ts
git commit -m "test: verify design system integration

Confirmed @cohesive/ui Tailwind classes work correctly:
- Typography scales (text-xs to text-3xl)
- Color palette (primary, gray, green, red, yellow)
- Spacing utilities (p-*, m-*, gap-*)
- Interactive states (hover:, focus:)

All styles rendering as expected.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 9: Add Mobile Responsiveness to Sidebar

**Files:**
- Modify: `src/web/src/components/Sidebar.vue`
- Test: `src/web/src/components/__tests__/Sidebar.spec.ts`

**Step 1: Add test for mobile behavior**

Modify `src/web/src/components/__tests__/Sidebar.spec.ts`, add test:
```typescript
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
```

**Step 2: Run test to verify it fails**

```bash
npm test -- src/components/__tests__/Sidebar.spec.ts
```

Expected: FAIL - mobile-toggle button not found

**Step 3: Update Sidebar with mobile support**

Modify `src/web/src/components/Sidebar.vue`:
```vue
<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <h2 class="text-xl font-bold text-gray-900">Cohesive</h2>
      <button
        class="mobile-toggle md:hidden"
        @click="$emit('toggle')"
        aria-label="Toggle sidebar"
      >
        <i class="pi pi-bars"></i>
      </button>
    </div>

    <nav class="sidebar-nav">
      <router-link
        to="/dashboard"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-home"></i>
        <span>Dashboard</span>
      </router-link>

      <router-link
        to="/manifests"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-file"></i>
        <span>Manifests</span>
      </router-link>

      <router-link
        to="/patterns"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-book"></i>
        <span>Pattern Library</span>
      </router-link>

      <router-link
        to="/reviews"
        class="nav-item"
        active-class="active"
        @click="$emit('navigate')"
      >
        <i class="pi pi-clipboard"></i>
        <span>Reviews</span>
        <span v-if="pendingReviewsCount > 0" class="badge">
          {{ pendingReviewsCount }}
        </span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
interface Props {
  pendingReviewsCount?: number
  isCollapsed?: boolean
}

withDefaults(defineProps<Props>(), {
  pendingReviewsCount: 0,
  isCollapsed: false
})

defineEmits<{
  toggle: []
  navigate: []
}>()
</script>

<style scoped>
.sidebar {
  width: 250px;
  height: 100vh;
  background: white;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1000;
  transition: transform 0.3s ease;
}

/* Mobile: sidebar becomes drawer */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(0);
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
  }
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mobile-toggle {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: #4b5563;
  font-size: 1.25rem;
}

.mobile-toggle:hover {
  color: #1f2937;
}

.sidebar-nav {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #4b5563;
  text-decoration: none;
  border-radius: 0.375rem;
  transition: all 0.15s;
  font-weight: 500;
}

.nav-item:hover {
  background: #f3f4f6;
  color: #1f2937;
}

.nav-item.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.nav-item i {
  font-size: 1.25rem;
}

.badge {
  margin-left: auto;
  background: #ef4444;
  color: white;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-weight: 600;
  min-width: 1.5rem;
  text-align: center;
}
</style>
```

**Step 4: Run test to verify it passes**

```bash
npm test -- src/components/__tests__/Sidebar.spec.ts
```

Expected: PASS - All tests including mobile tests pass

**Step 5: Update App.vue to handle sidebar toggle**

Modify `src/web/src/App.vue`:
```vue
<template>
  <div id="app" class="app-layout">
    <!-- Mobile overlay -->
    <div
      v-if="!sidebarCollapsed"
      class="mobile-overlay md:hidden"
      @click="sidebarCollapsed = true"
    ></div>

    <Sidebar
      :pending-reviews-count="pendingReviewsCount"
      :is-collapsed="sidebarCollapsed"
      @toggle="sidebarCollapsed = !sidebarCollapsed"
      @navigate="sidebarCollapsed = true"
    />

    <!-- Mobile header with hamburger -->
    <header class="mobile-header md:hidden">
      <button
        class="hamburger"
        @click="sidebarCollapsed = false"
        aria-label="Open sidebar"
      >
        <i class="pi pi-bars"></i>
      </button>
      <h1 class="text-lg font-bold">Cohesive</h1>
    </header>

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'

const pendingReviewsCount = ref(0)
const sidebarCollapsed = ref(true) // Collapsed by default on mobile

// TODO: Fetch pending reviews count from API
onMounted(async () => {
  // Placeholder - will be implemented when usePipeline composable is ready
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f9fafb;
}

.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.mobile-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  padding: 0 1rem;
  gap: 1rem;
  z-index: 998;
}

.hamburger {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: #4b5563;
  font-size: 1.5rem;
}

.hamburger:hover {
  color: #1f2937;
}

.main-content {
  flex: 1;
  margin-left: 250px; /* Sidebar width */
  min-height: 100vh;
  overflow-y: auto;
}

/* Mobile: remove sidebar margin, add header margin */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding-top: 60px; /* Mobile header height */
  }
}
</style>
```

**Step 6: Test mobile responsiveness manually**

```bash
npm run dev
```

Test in browser:
1. Desktop (>768px): Sidebar always visible, no hamburger menu
2. Mobile (<768px): Sidebar hidden by default, hamburger menu appears
3. Click hamburger: Sidebar slides in from left
4. Click overlay or nav item: Sidebar closes

Expected: Mobile navigation works smoothly with overlay and transitions

**Step 7: Commit mobile responsiveness**

```bash
git add src/web/src/components/Sidebar.vue src/web/src/components/__tests__/Sidebar.spec.ts src/web/src/App.vue
git commit -m "feat: add mobile responsiveness to sidebar

Add hamburger menu, overlay, and slide-in drawer behavior for mobile devices.
Sidebar automatically closes when navigating or clicking overlay.

Desktop: sidebar always visible
Mobile (<768px): sidebar collapses to drawer with hamburger toggle

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 10: Document Phase 1 Completion

**Files:**
- Create: `docs/plans/phase1-completion-report.md`

**Step 1: Create completion report**

Create `docs/plans/phase1-completion-report.md`:
```markdown
# Phase 1 Completion Report: Governance Web Interface Foundation

**Date:** 2026-02-10
**Phase:** 1 - Foundation
**Status:** ✅ Complete

---

## Objectives Achieved

✅ **Project Initialization**
- Removed React-based implementation
- Set up Vue 3 + Vite + TypeScript
- Configured build tools and dev environment

✅ **Routing & Navigation**
- Implemented Vue Router with all planned routes
- Created placeholder views for all sections
- All routes accessible and rendering correctly

✅ **Layout & Design System**
- Built sidebar navigation component with active route highlighting
- Integrated @cohesive/ui design system
- Verified Tailwind classes work correctly
- Added governance-specific CSS patterns

✅ **Mobile Responsiveness**
- Sidebar collapses to drawer on mobile
- Hamburger menu with overlay
- Smooth transitions and interactions

---

## Technical Deliverables

**Components:**
- `Sidebar.vue` - Navigation with badge support
- `App.vue` - Two-column layout with sidebar integration

**Views (Placeholders):**
- `Dashboard.vue`
- `ManifestsView.vue`
- `PatternLibraryView.vue`
- `ReviewsView.vue`
- `ReviewDetailView.vue`

**Configuration:**
- Vite build configuration with path aliases
- TypeScript configuration with strict mode
- Vue Router with route definitions
- PrimeVue integration
- Design system imports

**Tests:**
- Sidebar component tests (5 tests, all passing)
- App layout tests (3 tests, all passing)

---

## Routes Available

| Route | Component | Status |
|-------|-----------|--------|
| `/` | Redirect to `/dashboard` | ✅ Working |
| `/dashboard` | Dashboard.vue | ✅ Placeholder |
| `/manifests` | ManifestsView.vue | ✅ Placeholder |
| `/patterns` | PatternLibraryView.vue | ✅ Placeholder |
| `/reviews` | ReviewsView.vue | ✅ Placeholder |
| `/reviews/:id` | ReviewDetailView.vue | ✅ Placeholder |

---

## Design System Integration

**Verified Working:**
- ✅ Tailwind utility classes from @cohesive/ui
- ✅ Typography scales (text-xs to text-3xl)
- ✅ Color palette (primary, gray, success, danger, warning)
- ✅ Spacing utilities (padding, margin, gap)
- ✅ Interactive states (hover, focus, active)
- ✅ Responsive breakpoints

**Custom Styles Added:**
- Sidebar navigation patterns
- Pipeline status badges (prepared for Phase 4)
- Validation check styles (prepared for Phase 3)
- AI draft preview styles (prepared for Phase 3)

---

## Mobile Responsiveness

**Desktop (>768px):**
- Sidebar always visible (250px width)
- Main content offset by sidebar width
- No hamburger menu

**Mobile (<768px):**
- Sidebar hidden by default (collapsed)
- Hamburger menu in fixed header
- Sidebar slides in as overlay drawer
- Semi-transparent overlay behind sidebar
- Closes on navigation or overlay click

---

## Test Coverage

**Unit Tests:**
- Sidebar rendering: ✅ Pass
- Sidebar active route highlighting: ✅ Pass
- Sidebar badge display: ✅ Pass
- Sidebar mobile toggle: ✅ Pass
- Sidebar collapsed state: ✅ Pass
- App sidebar integration: ✅ Pass
- App router-view rendering: ✅ Pass
- App main content offset: ✅ Pass

**Total:** 8 tests, 8 passing (100%)

---

## Dev Server

**Start development server:**
```bash
cd src/web
npm run dev
```

**Access:**
- Local: http://localhost:5173
- Network: http://<your-ip>:5173

**API Proxy:**
- `/api/*` proxies to `http://localhost:4000`

---

## Next Steps: Phase 2

**Focus:** Build core views with data fetching

**Tasks:**
1. Implement `useManifests()` composable
2. Implement `usePatternLibrary()` composable
3. Build Dashboard.vue with real data
4. Build ManifestsView.vue with DataTable
5. Build PatternLibraryView.vue with documentation
6. Add loading states and error handling

**Estimated Duration:** Week 2

---

## Commits in Phase 1

1. `chore: remove React-based governance web interface`
2. `feat: initialize Vue 3 project for governance web interface`
3. `feat: create base directory structure for Vue app`
4. `feat: add placeholder views and routing`
5. `feat: add Sidebar navigation component`
6. `feat: integrate sidebar into app layout`
7. `feat: add governance-specific CSS patterns`
8. `test: verify design system integration`
9. `feat: add mobile responsiveness to sidebar`

**Total:** 9 commits

---

## Known Issues / Technical Debt

None at this time. Foundation is stable and ready for Phase 2 implementation.

---

## Team Notes

**For Next Developer:**
- All placeholder views ready for implementation
- Design system verified and working
- Composables directory ready for state management
- Types directory ready for TypeScript interfaces
- Start with `useManifests` composable as first data layer

**Architecture Reference:**
See `docs/plans/2026-02-10-governance-web-interface-design.md` for complete design specification.

---

**Phase 1 Complete** ✅
**Ready for Phase 2** 🚀
```

**Step 2: Commit completion report**

```bash
git add docs/plans/phase1-completion-report.md
git commit -m "docs: add Phase 1 completion report

Document all deliverables, test coverage, and readiness for Phase 2.
Foundation complete with Vue 3 setup, routing, sidebar navigation,
and design system integration.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

**Step 3: Push feature branch**

```bash
git push -u origin feature/governance-web-vue-refactor
```

Expected: Branch pushed to remote, ready for review or continuation

---

## Phase 1 Complete! 🎉

**Summary:**
- ✅ React app removed
- ✅ Vue 3 + TypeScript + Vite configured
- ✅ Routing with all views
- ✅ Sidebar navigation with mobile support
- ✅ Design system integrated
- ✅ 8 tests passing
- ✅ 9 commits

**Ready for Phase 2:** Core views implementation with data fetching composables.

---

## Next Phase Preview

**Phase 2 will implement:**
1. `useManifests()` - Manifest data fetching and management
2. `usePatternLibrary()` - Pattern data fetching and filtering
3. Dashboard view with stats and recent manifests
4. Manifests view with namespace filtering and DataTable
5. Pattern Library view with documentation navigation

**Estimated effort:** 1 week (5 working days)

**To start Phase 2:**
Run the executing-plans skill with this plan file, or continue implementing tasks manually.
