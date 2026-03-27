# UI Generator Design

> **Date:** 2026-01-29
> **Status:** Design Approved
> **Branch:** feature/governance-ui-layer

## Overview

Extend the governance-driven code generation pattern to create complete Vue 3 web applications. Generate CRUD interfaces with capability-driven UI components directly from entity manifests, following the same philosophy as OpenAPI, Route, and Schema generators.

## Goals

1. **Pattern Consistency** - Apply same generative approach used for backend to frontend
2. **CRUD + Capabilities** - Generate complete UI for basic operations plus all capability actions
3. **Single Runtime** - Serve both API and web frontend from one Express application
4. **Full TypeScript** - Strict typing matching backend generators
5. **Production Ready** - Complete, working UI out of the box

## Technology Stack

**Framework:** Vue 3 with Composition API
- Modern, TypeScript-friendly
- Modular patterns align with governance model
- Composition API enables clear, generated code

**Component Library:** PrimeVue
- Enterprise-grade components
- Strong TypeScript support
- Comprehensive form/table components

**Data Fetching:** Composables Pattern
- `useIncidents()`, `useLocations()`, etc.
- One composable per entity
- Clean separation, easy to extend

**Validation:** Zod (client + server)
- Reuse backend schemas
- Client-side validation before API calls
- Display API errors gracefully

**State Management:** Composable state + Toast notifications
- Loading/error states in composables
- User feedback via PrimeVue Toast
- No heavy state management library needed

**Auth Strategy:** Stub composable with clear interface
- `useAuth()` provides contract
- Dev stub works immediately
- Users implement in `custom/web/composables/useAuth.ts`

**Capability Conditions:** Disabled with tooltips
- Show all features
- Disable when conditions not met
- Tooltip explains why

## Architecture

### Sidecar Pattern (Code Separation)

**Updated Structure:** Both API and web code live under `generated/` with clear separation:

```
apps/emergency-mgmt/
  generated/
    api/                     # Backend generated code
      routes/
        incidents.ts
        locations.ts
      schemas/
        incident.ts
        location.ts
      migrations/
        001_create_incidents.sql
      openapi/
        incidents.yaml
        locations.yaml
      repositories/
        IncidentRepository.ts
        LocationRepository.ts

    web/                     # Frontend generated code
      components/
        incidents/
          IncidentList.vue
          IncidentForm.vue
          IncidentDetail.vue
          IncidentAssignmentDialog.vue
          IncidentAuditViewer.vue
          IncidentLifecycleActions.vue
        locations/
          ...
      composables/
        useIncidents.ts
        useLocations.ts
        useApiClient.ts
        useAuth.ts           # Stub implementation
      layouts/
        MainLayout.vue
        Header.vue
        Sidebar.vue
      router/
        index.ts             # Complete Vue Router
      types/
        api-types.ts         # TypeScript from manifests

  custom/
    api/                     # Backend extensions
      hooks/
      validators/
      policies/

    web/                     # Frontend extensions
      components/            # User overrides
      composables/
        useAuth.ts           # User implements auth
      styles/
        custom.css

  runtime/
    index.ts                 # Single server (API + web)
    app.ts                   # Express app
    ui/
      main.ts                # Vue entry point
      App.vue                # Root component
```

**Key Benefits:**
- **Clear separation** - `api/` vs `web/` at same level
- **Symmetry** - Both follow same generated/custom pattern
- **Extensible** - Could add `generated/cli/`, `generated/workers/`, etc.
- **Organized** - Each layer has dedicated space

### Migration from Current Structure

**BREAKING CHANGE:** This requires updating all existing generators.

**Current paths:**
```
apps/{app}/generated/
  routes/
  schemas/
  migrations/
  openapi/
  repositories/
```

**New paths:**
```
apps/{app}/generated/api/
  routes/
  schemas/
  migrations/
  openapi/
  repositories/
```

**Generators to update:**
- `RouteGenerator` → output to `generated/api/routes/`
- `SchemaGenerator` → output to `generated/api/schemas/`
- `MigrationGenerator` → output to `generated/api/migrations/`
- `OpenAPIGenerator` → output to `generated/api/openapi/`
- `RepositoryGenerator` → output to `generated/api/repositories/`
- All CLI tools → update output paths

**Runtime imports to update:**
```typescript
// Before
import { incidentsRouter } from '../generated/routes/incidents.js';

// After
import { incidentsRouter } from '../generated/api/routes/incidents.js';
```

**Impact:**
- Low risk (code generation only)
- No data migration needed
- One-time update to all generator CLIs
- Update CLAUDE.md instructions

### Single Runtime (API + Frontend)

```typescript
// apps/emergency-mgmt/runtime/app.ts
import express from 'express';
import { createServer } from 'vite';
import path from 'path';

// Import API routes from generated/api/
import { incidentsRouter } from '../generated/api/routes/incidents.js';
import { locationsRouter } from '../generated/api/routes/locations.js';

const app = express();

// Parse JSON bodies
app.use(express.json());

// API routes (take precedence - must be before static files)
app.use('/api/v1/incidents', incidentsRouter);
app.use('/api/v1/locations', locationsRouter);

if (process.env.NODE_ENV === 'production') {
  // Serve built Vue app from dist/web
  app.use(express.static(path.join(__dirname, '../../dist/web')));

  // SPA fallback - all other routes serve index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../dist/web/index.html'));
  });
} else {
  // Development: Vite dev server middleware
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom'
  });
  app.use(vite.middlewares);
}

export default app;
```

**Benefits:**
- Single port (3000)
- No CORS issues
- Shared session/auth
- Simple deployment

### Generator Pattern

```typescript
export class UIGenerator {
  constructor(manifests: EntityManifest[]) {}

  generateFiles(): GeneratedFile[] {
    const files = [];

    // Per-entity components
    for (const manifest of manifests) {
      files.push(...this.generateEntityComponents(manifest));
      files.push(this.generateEntityComposable(manifest));
    }

    // Shared infrastructure
    files.push(this.generateApiClient());
    files.push(this.generateAuthComposable());
    files.push(this.generateRouter());
    files.push(this.generateLayouts());
    files.push(this.generateTypeDefinitions());
    files.push(this.generateConfig());

    return files;
  }
}
```

## Component Generation Patterns

### Per-Entity Component Set

For each entity (e.g., `Incident`), generate 6 core components:

**1. EntityList.vue** - Table view
- PrimeVue DataTable with columns from manifest fields
- Filtering, sorting, pagination
- Action menu (Edit, Delete, capability actions)
- Lifecycle state badges
- "Create New" button

**2. EntityForm.vue** - Create/Edit form
- Form fields generated from manifest:
  - `string/text` → InputText/Textarea
  - `number` → InputNumber
  - `date/datetime` → Calendar
  - `enum` → Dropdown
  - `boolean` → Checkbox
  - `reference` → Dropdown with lookup
- Client-side Zod validation
- Detects create vs edit mode from route

**3. EntityDetail.vue** - Read-only view
- Field display in card layout
- Lifecycle status badge
- Action toolbar (Edit, Delete, transitions)
- Capability panels (Audit, Assignment, SLA, Escalation)
- Related entities as links

**4. EntityAssignmentDialog.vue** - If `assignment` capability
- Modal dialog
- User/team picker (Dropdown with lookup)
- Notes field
- Calls assignment API

**5. EntityAuditViewer.vue** - If `audit` capability
- PrimeVue Timeline component
- Shows before/after values
- Filterable by action type
- Compact mode for embedding

**6. EntityLifecycleActions.vue** - If entity has lifecycle
- Button group for valid transitions
- Disabled when transition not allowed
- Dialogs for transitions requiring input
- Success/error feedback

### Composable Pattern

Each entity gets a composable with all data operations:

```typescript
export function useIncidents() {
  const toast = useToast();
  const incidents = ref<Incident[]>([]);
  const currentIncident = ref<Incident | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  // CRUD
  const fetchAll = async (filters?) => { /* ... */ };
  const fetchOne = async (id) => { /* ... */ };
  const create = async (data) => {
    const validated = incidentSchema.parse(data);
    // API call
    toast.add({ severity: 'success', summary: 'Created' });
  };
  const update = async (id, data) => { /* ... */ };
  const remove = async (id) => { /* ... */ };

  // Capabilities
  const assign = async (id, assignedTo, notes?) => { /* ... */ };
  const getAssignmentHistory = async (id) => { /* ... */ };
  const getAuditTrail = async (id) => { /* ... */ };
  const escalate = async (id, escalatedTo, reason) => { /* ... */ };

  // Lifecycle
  const transition = async (id, transitionName, data?) => { /* ... */ };

  // Helpers
  const canEscalate = computed(() =>
    currentIncident.value?.severity === 'critical'
  );

  return {
    incidents, currentIncident, loading, error,
    fetchAll, fetchOne, create, update, remove,
    assign, getAssignmentHistory, getAuditTrail, escalate,
    transition, canEscalate
  };
}
```

**Key Features:**
- Loading/error state for components
- Toast notifications for user feedback
- Client-side validation with Zod
- Conditional capability helpers
- API errors handled gracefully

## Routing & Navigation

### Generated Router

Complete Vue Router instance with routes for all entities:

```typescript
const routes = [
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'dashboard', component: Dashboard },

      // Per-entity routes (generated)
      { path: 'incidents', name: 'incidents', component: IncidentList },
      { path: 'incidents/new', name: 'incidents-create', component: IncidentForm },
      { path: 'incidents/:id', name: 'incidents-detail', component: IncidentDetail },
      { path: 'incidents/:id/edit', name: 'incidents-edit', component: IncidentForm },

      // ... repeat for all entities
    ],
  },
];
```

**Route Naming Convention:**
- List: `/{entity-plural}` (e.g., `/incidents`)
- Create: `/{entity-plural}/new`
- Detail: `/{entity-plural}/{id}`
- Edit: `/{entity-plural}/{id}/edit`

### Navigation Menu

Sidebar generated from manifests:

```vue
<nav class="sidebar-nav">
  <RouterLink to="/" exact-active-class="active">
    <i class="pi pi-home"></i>
    <span>Dashboard</span>
  </RouterLink>

  <!-- Generated from manifests -->
  <div class="nav-section">
    <div class="nav-section-title">Emergency Management</div>
    <RouterLink to="/incidents"><i class="pi pi-exclamation-triangle"></i> Incidents</RouterLink>
    <RouterLink to="/locations"><i class="pi pi-map-marker"></i> Locations</RouterLink>
    <RouterLink to="/responders"><i class="pi pi-users"></i> Responders</RouterLink>
    <!-- ... -->
  </div>
</nav>
```

### Auth Guard

```typescript
router.beforeEach((to, from, next) => {
  const { isAuthenticated } = useAuth();

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    next({ name: 'login' });
  } else {
    next();
  }
});
```

## Layout System

### MainLayout.vue

Full application shell:
- Header (top bar with logo, user menu, notifications)
- Sidebar (navigation menu from manifests)
- Content area (RouterView with breadcrumbs)
- Toast container (global notifications)
- Responsive (collapsible sidebar on mobile)

### Header.vue

Top navigation bar:
- App title
- Hamburger menu (mobile)
- Notification bell (badge count)
- User menu dropdown (Profile, Settings, Logout)

### Sidebar.vue

Navigation menu:
- Dashboard link
- Entity links (generated from manifests)
- Active state highlighting
- Collapsible on mobile

## Capability-Driven UI

### Conditional Display

Features show/hide based on capability conditions:

```vue
<Button
  label="Escalate"
  icon="pi pi-arrow-up"
  :disabled="!canEscalate"
  v-tooltip="escalationTooltip"
  @click="escalate(incident)"
/>

const canEscalate = computed(() => incident.value?.severity === 'critical');
const escalationTooltip = computed(() =>
  !canEscalate.value
    ? 'Escalation only available for critical incidents'
    : 'Escalate to supervisor'
);
```

**Pattern:** Disabled with tooltip
- User sees feature exists
- Tooltip explains why not available
- Guides toward solution

### Capability Panels

Detail view shows panels based on capabilities:

```vue
<!-- Assignment Panel -->
<Card v-if="hasCapability('assignment')">
  <template #title>
    <span>Assignment</span>
    <Button label="Assign" @click="showAssignDialog" />
  </template>
  <template #content>
    <div v-if="incident.assigned_to">
      Assigned to: {{ incident.assigned_to }}
      <Button label="View History" @click="showHistory" />
    </div>
  </template>
</Card>

<!-- SLA Panel -->
<Card v-if="hasCapability('sla')">
  <template #title>SLA Status</template>
  <template #content>
    <Tag :value="slaStatus.breached ? 'Breached' : 'On Track'" />
    <span>{{ formatTimeRemaining(slaStatus.time_remaining_ms) }}</span>
  </template>
</Card>
```

## Validation Strategy

### Client-Side + Server-Side

**1. Generate Zod schemas from manifests:**

```typescript
export const incidentSchema = auditableEntitySchema.extend({
  title: z.string().min(1, 'Title is required'),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  // ... from manifest field definitions
});
```

**2. Validate in composable before API call:**

```typescript
const create = async (data) => {
  // Client validation
  const validated = incidentSchema.parse(data);

  try {
    return await apiClient.post('/api/v1/incidents', validated);
  } catch (err) {
    // Display API errors
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
    toast.add({ severity: 'error', summary: 'Failed' });
    throw err;
  }
};
```

**3. Display errors in form:**

```vue
<InputText
  v-model="formData.title"
  :class="{ 'p-invalid': errors.title }"
/>
<small v-if="errors.title" class="p-error">{{ errors.title }}</small>
```

**Benefits:**
- Immediate feedback (client-side)
- Governance enforcement (server-side)
- Same rules on both sides (no drift)

## API Integration

### API Client Setup

```typescript
// composables/useApiClient.ts
import axios from 'axios';
import { useAuth } from './useAuth';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 30000,
});

// Request interceptor - add auth
apiClient.interceptors.request.use((config) => {
  const { token, user } = useAuth();
  if (token.value) {
    config.headers.Authorization = `Bearer ${token.value}`;
  }
  if (user.value?.tenant_id) {
    config.headers['X-Tenant-ID'] = user.value.tenant_id;
  }
  return config;
});

export { apiClient };
```

### Environment Configuration

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:3000

# .env.production
VITE_API_BASE_URL=https://api.production.com
```

### Usage in Composables

```typescript
const fetchAll = async () => {
  // Calls http://localhost:3000/api/v1/incidents
  const response = await apiClient.get('/api/v1/incidents');
  return response.data;
};
```

## Authentication

### Auth Composable Stub

Generated stub that works immediately:

```typescript
// generated/web/composables/useAuth.ts
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  tenant_id: string;
  roles: string[];
}

export function useAuth() {
  // Stub - replace in custom/web/composables/useAuth.ts
  const user = ref<AuthUser | null>({
    id: 'dev-user-uuid',
    name: 'Dev User',
    email: 'dev@example.com',
    tenant_id: 'dev-tenant-uuid',
    roles: ['admin']
  });

  const token = ref<string | null>('dev-token');
  const login = async (credentials) => { /* stub */ };
  const logout = async () => { /* stub */ };
  const isAuthenticated = computed(() => !!user.value);

  return { user, token, login, logout, isAuthenticated };
}
```

**Users override in:**
`apps/{app}/custom/web/composables/useAuth.ts`

## Type Generation

### From Manifests to TypeScript

```typescript
// Generated from manifest
export const incidentSchema = z.object({
  // Base fields
  id: z.string().uuid(),
  created_at: z.string().datetime(),
  // ...

  // Entity fields (from manifest)
  title: z.string().min(1),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  // ...

  // Capability fields (from capabilities)
  assigned_to: z.string().uuid().nullable(),
  assigned_at: z.string().datetime().nullable(),
});

export type Incident = z.infer<typeof incidentSchema>;
export type CreateIncidentRequest = Omit<Incident, keyof BaseEntity>;
export type UpdateIncidentRequest = Partial<CreateIncidentRequest>;
```

### Reusable Types

```typescript
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface AuditLogEntry {
  id: string;
  entity: string;
  action: 'create' | 'update' | 'delete' | 'state_change';
  changed_by: string;
  changed_at: string;
  changes: Record<string, any>;
  previous_values: Record<string, any>;
  new_values: Record<string, any>;
}
```

## Field Type Mapping

### Manifest to Form Components

| Manifest Type | Form Component | Validation |
|---------------|----------------|------------|
| `string` | `InputText` | Max length |
| `text` | `Textarea` | Max length |
| `number` | `InputNumber` | Min/max |
| `integer` | `InputNumber` step=1 | Integer only |
| `boolean` | `Checkbox` | True/false |
| `date` | `Calendar` | Date format |
| `datetime` | `Calendar` showTime | DateTime format |
| `enum` | `Dropdown` | One of values |
| `reference` | `Dropdown` + lookup | UUID format |

### Manifest to Table Columns

| Manifest Type | Display | Filterable |
|---------------|---------|------------|
| `string` | Text | Yes (contains) |
| `enum` | Tag (colored) | Yes (dropdown) |
| `date` | Formatted date | Yes (range) |
| `boolean` | Yes/No tag | Yes (dropdown) |
| `reference` | Link to entity | No |

## Generator Implementation

### CLI Tool

```bash
npm run generate:web <app-name>
```

```typescript
// src/generators/ui-cli.ts
async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:web <app-name>');
    process.exit(1);
  }

  console.log(`Generating web UI for app: ${appName}`);

  const manifests = await loadManifests(appName);
  const generator = new UIGenerator(manifests);
  const files = generator.generateFiles();

  // Output to apps/{app}/generated/web/
  const outputDir = join('apps', appName, 'generated', 'web');

  for (const file of files) {
    const filePath = join(outputDir, file.filename);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, file.content);
    console.log(`  ✓ ${file.filename}`);
  }

  console.log(`\n✅ Generated ${files.length} files to ${outputDir}`);
}
```

**Parallel API generator updates:**

All existing generators should be updated to output to `generated/api/`:

```typescript
// Example: route-cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'routes');

// Example: schema-cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'schemas');

// Example: migration-cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'migrations');
```

### UIGenerator Class

```typescript
export class UIGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generateFiles(): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    // Per-entity components
    for (const manifest of this.manifests) {
      files.push(...this.generateEntityComponents(manifest));
      files.push(this.generateEntityComposable(manifest));
    }

    // Shared infrastructure
    files.push(this.generateApiClient());
    files.push(this.generateAuthComposable());
    files.push(this.generateRouter());
    files.push(this.generateMainLayout());
    files.push(this.generateHeader());
    files.push(this.generateSidebar());
    files.push(this.generateDashboard());
    files.push(this.generateTypeDefinitions());
    files.push(this.generateViteConfig());
    files.push(this.generatePackageJson());
    files.push(this.generateHtmlTemplate());
    files.push(this.generateMainApp());

    return files;
  }

  private generateEntityComponents(manifest: EntityManifest): GeneratedFile[] {
    const files = [
      this.generateListComponent(manifest),
      this.generateFormComponent(manifest),
      this.generateDetailComponent(manifest),
    ];

    // Capability-specific components
    if (this.hasCapability(manifest, 'assignment')) {
      files.push(this.generateAssignmentDialog(manifest));
    }
    if (this.hasCapability(manifest, 'audit')) {
      files.push(this.generateAuditViewer(manifest));
    }
    if (manifest.lifecycle) {
      files.push(this.generateLifecycleActions(manifest));
    }

    return files;
  }
}
```

## Configuration Files

### package.json

```json
{
  "name": "emergency-mgmt-ui",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.3.0",
    "primevue": "^3.50.0",
    "primeicons": "^7.0.0",
    "axios": "^1.6.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "typescript": "^5.3.0",
    "vite": "^5.1.0",
    "vue-tsc": "^1.8.27"
  }
}
```

### vite.config.ts

```typescript
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './generated/web'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist/web',
  },
});
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "preserve",
    "strict": true,
    "moduleResolution": "bundler",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./generated/web/*"]
    }
  },
  "include": ["generated/web/**/*", "runtime/ui/**/*"]
}
```

## Build & Deployment

### Development

```bash
# Terminal 1 - API server
cd apps/emergency-mgmt
npm run dev

# Terminal 2 - Vite dev server (proxies to API)
npm run dev:ui
```

Or with single runtime:

```bash
npm run dev  # Starts Express with Vite middleware
```

### Production Build

```bash
npm run build:web     # Vite build → dist/web
npm run build:api     # TypeScript → dist
npm run build         # Both

npm start             # Serve API + static web
```

### Docker

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Build frontend
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:web

# Build backend
RUN npm run build:api

# Serve both
EXPOSE 3000
CMD ["npm", "start"]
```

## Success Criteria

**Prerequisites (folder restructure):**
- [ ] Update all existing generators to output to `generated/api/`
- [ ] Update all CLI tools with new output paths
- [ ] Update runtime imports to use `generated/api/routes/`, etc.
- [ ] Update CLAUDE.md with new structure
- [ ] Verify existing generators still work after migration

**UI Generator:**
- [ ] Generate complete Vue 3 app from manifests
- [ ] CRUD operations for all entities
- [ ] Capability-driven UI (assignment, audit, lifecycle, etc.)
- [ ] Full layout system (header, sidebar, breadcrumbs)
- [ ] Client-side validation with Zod
- [ ] TypeScript types from manifests
- [ ] Composables for all entities
- [ ] Single runtime serving API + frontend
- [ ] Auth stub with clear extension point
- [ ] Responsive design (desktop, tablet, mobile)
- [ ] All components strongly typed
- [ ] Works immediately after generation

## Future Enhancements

**Phase 2:**
- Dashboard with entity metrics
- Advanced filtering (date ranges, multi-select)
- Bulk operations (delete multiple, bulk assign)
- Export to CSV/Excel
- Dark mode support
- Accessibility improvements (ARIA labels, keyboard nav)

**Phase 3:**
- Custom field rendering (user provides Vue components for field types)
- Layout customization (user overrides default layouts)
- Advanced capability UIs (approval workflows, SLA dashboards)
- Real-time updates (WebSocket integration)
- Offline support (PWA)

## Implementation Notes

**Prerequisites:**

Before implementing the UI generator, the folder structure must be updated:

1. **Update existing generators** (RouteGenerator, SchemaGenerator, etc.)
   - Change output path from `generated/` to `generated/api/`
   - Update all CLI tools
   - Test each generator

2. **Update runtime imports**
   - Change imports from `../generated/routes/` to `../generated/api/routes/`
   - Update all affected files in `runtime/`

3. **Update documentation**
   - Update CLAUDE.md with new structure
   - Update generator design docs

4. **Verify backward compatibility**
   - Ensure all existing apps work with new structure
   - Run all generator tests

**Generator Complexity:**
- Medium complexity (similar to RouteGenerator)
- Template-based generation (Vue SFC strings)
- Type mapping from manifest fields
- Conditional logic for capabilities

**Testing Strategy:**
- Unit tests for generator methods
- Integration tests for generated files
- Visual regression tests for components (future)

**User Extension Points:**
- `custom/api/` - Backend extensions (hooks, validators, policies)
- `custom/web/components/` - Override generated components
- `custom/web/composables/useAuth.ts` - Implement auth
- `custom/web/styles/custom.css` - Global styles
- `custom/web/composables/use{Entity}Hooks.ts` - Extend composables

## Example: Generated Output

For `Incident` entity:

```
apps/emergency-mgmt/generated/web/
  components/incidents/
    IncidentList.vue              (350 lines)
    IncidentForm.vue              (280 lines)
    IncidentDetail.vue            (420 lines)
    IncidentAssignmentDialog.vue  (120 lines)
    IncidentAuditViewer.vue       (180 lines)
    IncidentLifecycleActions.vue  (150 lines)
  composables/
    useIncidents.ts               (250 lines)
  types/
    api-types.ts                  (100 lines for Incident)
```

Total per entity: ~1,850 lines of generated code
Total for 7 entities: ~13,000 lines
Shared infrastructure: ~2,000 lines

**Grand total: ~15,000 lines of production-ready Vue code generated from manifests.**
