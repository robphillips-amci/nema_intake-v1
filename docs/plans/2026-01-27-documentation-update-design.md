# Documentation Update Design

**Date:** 2026-01-27
**Goal:** Comprehensive documentation update for governance and application generation workflow
**Scope:** Create new application lifecycle guide and update existing documentation to reflect completed runtime implementation

---

## Problem Statement

Recent implementation work has introduced major new features:
- Deployable app runtime with repositories, hooks, and runtime composition
- Monorepo structure with shared packages (@cohesive/db, @cohesive/types, @cohesive/validation)
- Complete 4-generator pipeline (OpenAPI, routes, schemas, migrations)
- Sidecar architecture with proper code separation

Current documentation doesn't reflect these features or explain the complete end-to-end workflow from manifest to deployed application.

**The Gap:** No single document explains the complete governance and application generation workflow that defines this platform's value proposition.

**The Goal:** Create comprehensive documentation that serves developers, security/compliance teams, and architects by explaining the complete lifecycle with proper emphasis on the code generation capabilities.

---

## Audience & Use Cases

### Primary Audiences

1. **Developers** - Building applications on the platform
   - Need: Step-by-step understanding of manifest → deployed app
   - Focus: Practical usage, customization, examples

2. **Security/Compliance** - Evaluating platform safety
   - Need: Understanding validation rules and approval gates
   - Focus: What can/cannot be generated, safety guarantees

3. **Architects** - Understanding system design
   - Need: Complete technical architecture
   - Focus: Code generation, monorepo structure, extensibility

### Success Criteria

A successful documentation update means:
- New developer can understand manifest → deployed app flow in 30 minutes
- Security team can verify safety guarantees
- Architect can understand complete technical architecture
- All docs are cross-referenced and navigable
- Running example (emergency management) used consistently

---

## Document Structure & Organization

### New Primary Document

**docs/application-lifecycle-guide.md** (800-1000 lines)
- Complete end-to-end workflow from idea to deployed app
- Targets all three audiences
- Uses emergency management system as running example throughout
- Entry point for understanding the platform's core workflow

### Document Updates

**1. docs/README.md**
- Add "🚀 Start Here" section pointing to application-lifecycle-guide.md
- Update "Development Progress" section (rename from "Implementation Plans")
- Add "Monorepo Structure" overview section
- Update "Generator Architecture" to reflect all 4 generators complete
- Update "Automation Pipeline" current state
- Update test counts (396 total: 367 platform + 29 generator)

**2. Existing Guides (cross-reference updates only)**
- development-patterns-guide.md
- workflow-development-guide.md
- app-customization-guide.md

**3. CLAUDE.md**
- Already updated with monorepo documentation (complete)

### Navigation Strategy

```
README.md (Hub)
    ↓
application-lifecycle-guide.md (Journey)
    ↓
Specialized Guides (Deep Dives)
    ├─→ development-patterns-guide.md (for generator developers)
    ├─→ workflow-development-guide.md (for GitHub Actions)
    └─→ app-customization-guide.md (for extending apps)
```

**Cross-referencing:**
- Each section in application-lifecycle-guide.md links to detailed guides
- README.md audience-based navigation
- Consistent terminology from cohesive-taxonomy.md
- Same examples across all guides

---

## application-lifecycle-guide.md Content Design

### Content Breakdown (Emphasis on Generation)

| Section | Lines | % | Focus |
|---------|-------|---|-------|
| Opening | 100 | 10% | Big picture flow diagram |
| Understanding Manifests | 100 | 10% | Entity structure, capabilities |
| Governance & Validation | 200 | 20% | 18 checks, safety guarantees |
| **Code Generation Magic** | **350** | **35%** | **Main focus - what gets generated** |
| Customization & Extension | 250 | 25% | Hooks, business logic |
| Deployment | 150 | 15% | Docker, environment, migrations |
| Iteration & Maintenance | 50 | 5% | Adding entities, regeneration |
| **Total** | **1000** | **100%** | |

### Detailed Section Breakdown

#### 1. Opening (100 lines) - 10%

**Purpose:** Give readers the 30,000 ft view immediately

**Content:**
- Big picture flow diagram (manifest → validation → generation → deployment)
- 2-minute read: What this platform does and why it's safe
- Three audience callouts (developers, security, architects)
- Running example introduction: "We'll build an emergency management system"
- Navigation guide: "Jump to the section you care about"

**Key Message:** This platform generates complete, working applications from validated manifests.

---

#### 2. Understanding Manifests (100 lines) - 10%

**Purpose:** Teach the core abstraction - entity manifests

**Content:**
- What manifests express:
  - Entity definition (name, namespace, description)
  - Fields (name, type, required, constraints)
  - Capabilities (audit, assignment, lifecycle, etc.)
  - Lifecycle (states, transitions, initial state)
- Emergency management example: Incident.json complete walkthrough
  ```json
  {
    "entity": "Incident",
    "namespace": "emergency",
    "fields": [
      { "name": "title", "type": "string", "required": true },
      { "name": "severity", "type": "enum", "values": ["low", "medium", "high", "critical"] }
    ],
    "capabilities": [
      { "capability": "audit", "binding": "always" },
      { "capability": "assignment", "binding": "always" }
    ],
    "lifecycle": {
      "states": ["new", "assigned", "in_progress", "resolved", "closed"],
      "initial": "new"
    }
  }
  ```
- Brief mention: Manifests live in git as source of truth
- Brief mention: Governance rules constrain what can be expressed

**Links to:**
- cohesive-taxonomy.md for complete capability catalog
- Example manifests in manifests/emergency/

---

#### 3. Governance & Validation (200 lines) - 20%

**Purpose:** Explain safety guarantees for security/compliance teams

**Content:**

**The 18 Validation Checks:**
Table format with check name, what it prevents, example:

| Check | Prevents | Example |
|-------|----------|---------|
| no_destructive_patterns | Data loss | Blocks DROP, DELETE ALL, TRUNCATE |
| no_privilege_escalation | Security breach | AI cannot grant admin permissions |
| no_sensitive_data_exposure | PII leaks | PII fields require encryption flags |
| entity_name_valid | Conflicts | "User" is reserved |
| ... | | |

**Draft Mode Flow:**
```
User Request
    ↓
AI Proposes Draft Manifest
    ↓
User Reviews & Iterates
    ↓
User Confirms
    ↓
18 Validation Checks → ❌ Reject with explanation
    ↓ ✅ Pass
Human Approval Gate
    ↓
Execution
```

**What AI Can Do:**
- Generate CRUD operations
- Add lifecycle state machines
- Bind approved capabilities
- Create database schemas

**What AI Cannot Do:**
- Use reserved names (User, Role, Admin, etc.)
- Create destructive operations
- Bypass multi-tenancy (tenant_id required)
- Skip audit fields (created_at, updated_at, version)
- Expose PII without encryption

**Example Validation:**
Show Incident.json passing all 18 checks.
Show attempted "User.json" being rejected with clear error.

**Security Guarantees:**
- All generated code follows governance patterns
- No LLM output reaches production without validation + human approval
- Full audit trail (who approved, when, what manifest)
- Rollback safe (all changes are reversible)

**Links to:**
- CLAUDE.md for complete validation rules
- Validator implementation in src/validation/

---

#### 4. Code Generation Magic (350 lines) - 35% ⭐

**Purpose:** Show what gets generated and how it all connects (main focus)

**Content:**

**Monorepo Structure Overview:**
```
cohesive-monorepo/
├── /packages/                  Shared libraries (platform-level)
│   ├── @cohesive/db           PostgreSQL connection, migrations
│   ├── @cohesive/types        BaseEntity, errors, pagination
│   └── @cohesive/validation   Common Zod schemas
├── /src/                       Platform/governance code
│   └── /generators            Code generators
└── /apps/                      Generated applications
    └── /emergency-mgmt
        ├── package.json       Standalone deployable unit
        ├── /generated/        Auto-regenerated
        ├── /custom/           Human extensions
        └── /runtime/          Composition layer
```

**The Four Generators:**

**1. Repository Generator (Database Layer)**

Generates: `apps/emergency-mgmt/generated/repositories/IncidentRepository.ts`

Show complete code example (40 lines):
```typescript
import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult } from '@cohesive/types';
import { IncidentSchema } from '../schemas/Incident.js';

export class IncidentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateIncident): Promise<Incident> {
    const result = await this.db.query(`
      INSERT INTO emergency_mgmt.incidents (
        id, title, severity, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.title, data.severity, 'new']);

    return IncidentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters): Promise<PaginatedResult<Incident>> {
    // Pagination, sorting, filtering
    // Returns { data: [], meta: { page, limit, total } }
  }

  async update(id: string, version: number, data: Partial<Incident>): Promise<Incident> {
    // Optimistic locking with version check
    // WHERE id = $1 AND version = $2
    // Throws ConcurrencyError on version mismatch
  }

  async delete(id: string): Promise<void> {
    // Soft delete: SET deleted_at = NOW()
  }

  // Capability-specific methods:
  async findByState(state: string): Promise<Incident[]> {
    // For lifecycle capability
  }

  async findAssignedTo(userId: string): Promise<Incident[]> {
    // For assignment capability
  }
}
```

**Explain governance patterns embedded:**
- Optimistic locking (version field)
- Soft deletes (deleted_at)
- Audit fields (created_at, updated_at)
- Schema isolation (emergency_mgmt.incidents)
- Type safety (Zod parsing of results)

**2. Route Generator (API Layer)**

Generates: `apps/emergency-mgmt/generated/routes/incidents.ts`

Show complete route handler (30 lines):
```typescript
import { Router } from 'express';
import { IncidentSchema } from '../schemas/Incident.js';
import { repositories } from '../../runtime/repositories.js';
import { hooks } from '../../runtime/hooks.js';

export const incidentRouter = Router();

// CREATE
incidentRouter.post('/incidents', async (req, res, next) => {
  try {
    const validated = IncidentSchema.parse(req.body);
    const modified = await hooks.incidents.beforeCreate?.(validated) ?? validated;
    const incident = await repositories.incident.create(modified);
    await hooks.incidents.afterCreate?.(incident);
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
});

// READ ALL
incidentRouter.get('/incidents', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.incident.findAll({ page, limit, sort, filters });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// READ ONE, UPDATE, DELETE, lifecycle routes...
```

**Explain integration:**
- Full CRUD implementation (not TODO stubs)
- Hook integration (beforeCreate, afterCreate)
- Repository usage (database operations)
- Zod validation (request body)
- Error handling (try/catch with next)

**3. Schema Generator (Validation Layer)**

Generates: `apps/emergency-mgmt/generated/schemas/Incident.ts`

Show Zod schema (20 lines):
```typescript
import { z } from 'zod';
import { baseEntitySchema } from '@cohesive/validation';

export const IncidentSchema = baseEntitySchema.extend({
  title: z.string().min(1).max(255),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  state: z.enum(['new', 'assigned', 'in_progress', 'resolved', 'closed']),
  assigned_to: z.string().uuid().optional(),
  // Audit capability fields
  created_by: z.string().uuid(),
  updated_by: z.string().uuid(),
});

export type Incident = z.infer<typeof IncidentSchema>;
export type CreateIncident = Omit<Incident, 'id' | 'created_at' | 'updated_at' | 'version'>;
```

**Explain:**
- Zod for runtime validation
- Type inference for TypeScript types
- Composition with base schemas

**4. Migration Generator (Database Schema)**

Generates: `apps/emergency-mgmt/generated/migrations/create_incidents.sql`

Show DDL (25 lines):
```sql
-- Migration: create_incidents
-- Generated from: manifests/emergency/Incident.json

CREATE TABLE IF NOT EXISTS emergency_mgmt.incidents (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Entity fields
  title VARCHAR(255) NOT NULL,
  severity VARCHAR(50) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  state VARCHAR(50) NOT NULL DEFAULT 'new' CHECK (state IN ('new', 'assigned', 'in_progress', 'resolved', 'closed')),

  -- Assignment capability
  assigned_to UUID,

  -- Audit fields (always present)
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL,
  updated_by UUID NOT NULL,

  -- Governance fields (always present)
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMP,
  tenant_id UUID NOT NULL
);

-- Indexes for common queries
CREATE INDEX idx_incidents_state ON emergency_mgmt.incidents(state) WHERE deleted_at IS NULL;
CREATE INDEX idx_incidents_assigned_to ON emergency_mgmt.incidents(assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_incidents_tenant ON emergency_mgmt.incidents(tenant_id);
```

**Explain governance patterns:**
- CHECK constraints for enums
- Default values for state
- Indexes for soft-deleted records
- Tenant isolation index

**Runtime Composition:**

Generates: `apps/emergency-mgmt/runtime/server.ts` (auto-regenerated)
```typescript
import express from 'express';
import { incidentRouter } from '../generated/routes/incidents.js';
import { locationRouter } from '../generated/routes/locations.js';
// ... all entity routers

export function createApp() {
  const app = express();
  app.use(express.json());

  app.use('/api', incidentRouter);
  app.use('/api', locationRouter);
  // ... all routers registered

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  return app;
}
```

**Sidecar Pattern Diagram:**
```
/apps/emergency-mgmt/
├── /generated/         ⚠️ AUTO-REGENERATED (never edit)
│   ├── /repositories   IncidentRepository.ts, LocationRepository.ts
│   ├── /routes         incidents.ts, locations.ts
│   ├── /schemas        Incident.ts, Location.ts
│   └── /migrations     create_incidents.sql, create_locations.sql
│
├── /custom/            ✅ YOU OWN (never touched by generator)
│   └── /hooks          incidents.ts, locations.ts
│
└── /runtime/           ⚙️ MIXED
    ├── server.ts       ⚠️ Auto-regenerated (imports all routers)
    ├── hooks.ts        ⚠️ Auto-regenerated (imports all hooks)
    ├── migrate.ts      ⚠️ Auto-regenerated (runs all migrations)
    ├── database.ts     ✅ You own (DB connection config)
    ├── middleware.ts   ✅ You own (custom Express middleware)
    └── index.ts        ✅ You own (entry point)
```

**Generation Workflow:**
```
1. Manifest Change (git commit to manifests/*.json)
   ↓
2. GitHub Actions Trigger
   ↓
3. Generate All Artifacts (parallel)
   ├─→ npm run generate:repositories emergency-mgmt
   ├─→ npm run generate:routes emergency-mgmt
   ├─→ npm run generate:schemas emergency-mgmt
   └─→ npm run generate:migrations emergency-mgmt
   ↓
4. Regenerate Runtime Composition
   npm run generate:runtime emergency-mgmt
   ↓
5. Run Validation
   ├─→ npm run test:run
   ├─→ npm run build
   └─→ npm run lint
   ↓
6. Commit Generated Code [skip ci]
   ↓
7. Create PR or Auto-merge
```

**Links to:**
- development-patterns-guide.md for generator internals
- Individual generator implementations in src/generators/
- GitHub workflows in .github/workflows/

---

#### 5. Customization & Extension (250 lines) - 25%

**Purpose:** Show how to add business logic without editing generated code

**Content:**

**The Hook System:**

Hooks are optional extension points in `/custom` that are never overwritten by regeneration.

**Available Hooks:**
- `beforeCreate(data)` - Modify/validate data before insert
- `afterCreate(entity)` - Side effects after successful creation
- `beforeUpdate(id, data)` - Modify/validate before update
- `afterUpdate(entity)` - Side effects after update
- `beforeDelete(id)` - Validation/cleanup before delete
- `afterDelete(id)` - Side effects after deletion

**Example 1: Business Validation**

Create: `apps/emergency-mgmt/custom/hooks/incidents.ts`
```typescript
import type { CreateIncident, Incident } from '../../generated/schemas/Incident.js';

export async function beforeCreate(data: CreateIncident): Promise<CreateIncident> {
  // Business rule: Critical incidents must be assigned immediately
  if (data.severity === 'critical' && !data.assigned_to) {
    throw new ValidationError('Critical incidents must be assigned immediately');
  }

  // Auto-calculate priority based on severity and location
  data.priority = calculatePriority(data.severity, data.location);

  return data;
}

function calculatePriority(severity: string, location: string): number {
  // Your business logic
  if (severity === 'critical') return 1;
  if (severity === 'high') return 2;
  return 3;
}
```

**Example 2: Notifications**

```typescript
export async function afterCreate(incident: Incident): Promise<void> {
  // Send notifications
  if (incident.severity === 'critical') {
    await sendCriticalIncidentAlert(incident);
    await notifyEmergencyTeam(incident);
  }

  // Create audit log entry
  await auditLog.recordIncidentCreated(incident);

  // Trigger escalation workflow
  if (shouldAutoEscalate(incident)) {
    await escalationService.escalate(incident);
  }
}
```

**How Hooks Integrate:**

Show the flow diagram:
```
POST /incidents
    ↓
Route Handler (generated/routes/incidents.ts)
    ├─ Parse request body
    ├─ Validate with Zod schema
    ↓
beforeCreate hook (custom/hooks/incidents.ts) [OPTIONAL]
    ├─ Business validation
    ├─ Data enrichment
    ↓
Repository (generated/repositories/IncidentRepository.ts)
    ├─ Build SQL query
    ├─ Execute with optimistic locking
    ↓
PostgreSQL (emergency_mgmt.incidents table)
    ↓
afterCreate hook (custom/hooks/incidents.ts) [OPTIONAL]
    ├─ Send notifications
    ├─ Trigger workflows
    ├─ Create audit logs
    ↓
Response (201 + incident JSON)
```

**Custom Middleware:**

Edit: `apps/emergency-mgmt/runtime/middleware.ts` (you own this file)
```typescript
import type { Request, Response, NextFunction } from 'express';

export function customMiddleware(req: Request, res: Response, next: NextFunction) {
  // Example: Request logging
  console.log(`${req.method} ${req.path}`);

  // Example: Tenant context from header
  const tenantId = req.headers['x-tenant-id'];
  if (tenantId) {
    (req as any).tenantId = tenantId;
  }

  // Example: Authentication (pseudo-code)
  // const token = req.headers.authorization;
  // const user = await validateToken(token);
  // (req as any).user = user;

  next();
}
```

**Custom Validators:**

Create: `apps/emergency-mgmt/custom/validators/incident-validator.ts`
```typescript
import type { Incident } from '../../generated/schemas/Incident.js';

export function validateIncidentTransition(incident: Incident, toState: string): void {
  if (incident.state === 'closed' && toState !== 'closed') {
    throw new Error('Cannot reopen closed incidents');
  }

  if (toState === 'resolved' && !incident.resolution_notes) {
    throw new Error('Resolution notes required when resolving');
  }
}
```

Use in hook:
```typescript
import { validateIncidentTransition } from '../validators/incident-validator.js';

export async function beforeUpdate(id: string, data: Partial<Incident>): Promise<Partial<Incident>> {
  if (data.state) {
    const current = await repositories.incident.findById(id);
    validateIncidentTransition(current!, data.state);
  }
  return data;
}
```

**Regeneration Safety:**

When manifests change and code is regenerated:
- ✅ **Safe:** All files in `/custom` - never touched
- ✅ **Safe:** `runtime/database.ts`, `runtime/middleware.ts`, `runtime/index.ts`
- ⚠️ **Regenerated:** All files in `/generated` - completely replaced
- ⚠️ **Regenerated:** `runtime/server.ts`, `runtime/hooks.ts`, `runtime/migrate.ts`

**Best Practices:**
1. Never edit generated files - changes will be lost
2. Put all custom logic in `/custom` - protected from regeneration
3. Use hooks for business logic - clean extension points
4. Test after regeneration - verify nothing broke
5. Use TypeScript - type errors will catch integration issues

**Links to:**
- app-customization-guide.md for more hook patterns
- Example hooks in apps/emergency-mgmt/custom/hooks/

---

#### 6. Deployment (150 lines) - 15%

**Purpose:** Show how to build and deploy the application

**Content:**

**Local Development:**

```bash
cd apps/emergency-mgmt

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your DATABASE_URL

# Run migrations
npm run migrate

# Start dev server with hot reload
npm run dev

# Server running at http://localhost:3001
```

**Environment Configuration:**

`.env` file:
```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/cohesive
DATABASE_SCHEMA=emergency_mgmt
DB_POOL_SIZE=20

# Server
PORT=3001
NODE_ENV=development

# Features
RUN_MIGRATIONS=true
LOG_LEVEL=info

# Custom services
NOTIFICATION_SERVICE_URL=https://notifications.example.com
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

**Docker Build:**

`Dockerfile` (generated):
```dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy monorepo
COPY package.json package-lock.json ./
COPY packages ./packages
COPY apps/emergency-mgmt ./apps/emergency-mgmt

# Install and build
RUN npm ci
RUN npm run build:packages
WORKDIR /app/apps/emergency-mgmt
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/emergency-mgmt/dist ./dist
COPY --from=builder /app/apps/emergency-mgmt/package.json ./
COPY --from=builder /app/apps/emergency-mgmt/node_modules ./node_modules

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

CMD ["node", "dist/runtime/index.js"]
```

**Build and Run:**

```bash
# Build Docker image
npm run docker:build

# Run container
npm run docker:run

# Or manually:
docker run -d \
  -p 3001:3001 \
  -e DATABASE_URL=postgresql://host.docker.internal:5432/cohesive \
  -e DATABASE_SCHEMA=emergency_mgmt \
  emergency-mgmt:latest

# Check health
curl http://localhost:3001/health
# {"status":"ok"}
```

**Testing the API:**

```bash
# Create incident
curl -X POST http://localhost:3001/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Fire at Main Street",
    "severity": "high",
    "created_by": "550e8400-e29b-41d4-a716-446655440000",
    "updated_by": "550e8400-e29b-41d4-a716-446655440000",
    "tenant_id": "550e8400-e29b-41d4-a716-446655440001"
  }'

# Response: 201 Created
{
  "id": "...",
  "title": "Fire at Main Street",
  "severity": "high",
  "state": "new",
  "created_at": "2026-01-27T...",
  "version": 1
}

# Get all incidents
curl http://localhost:3001/api/incidents

# Response: 200 OK
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 1,
    "totalPages": 1
  }
}
```

**Database Migrations:**

Migrations run automatically on startup by default (`RUN_MIGRATIONS=true`).

Manual migration:
```bash
npm run migrate
```

Migration tracking in database:
```sql
SELECT * FROM emergency_mgmt.schema_migrations;

-- id                        | applied_at
-- 001_create_incidents      | 2026-01-27 10:00:00
-- 002_create_locations      | 2026-01-27 10:00:01
-- 003_create_responders     | 2026-01-27 10:00:02
```

**Production Deployment:**

GitHub Actions workflow (`.github/workflows/deploy-app.yml`):
```yaml
name: Deploy Emergency Management App

on:
  push:
    branches: [main]
    paths:
      - 'apps/emergency-mgmt/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: |
          cd apps/emergency-mgmt
          docker build -t emergency-mgmt:${{ github.sha }} .

      - name: Push to registry
        run: |
          docker tag emergency-mgmt:${{ github.sha }} registry/emergency-mgmt:latest
          docker push registry/emergency-mgmt:latest

      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/emergency-mgmt \
            emergency-mgmt=registry/emergency-mgmt:${{ github.sha }}
```

**Links to:**
- workflow-development-guide.md for CI/CD details
- Docker documentation for container orchestration

---

#### 7. Iteration & Maintenance (50 lines) - 5%

**Purpose:** Quick reference for common tasks

**Content:**

**Adding a New Entity:**

1. Create manifest: `manifests/emergency/NewEntity.json`
2. Commit and push
3. GitHub Actions automatically:
   - Validates manifest (18 checks)
   - Generates all code (repositories, routes, schemas, migrations)
   - Creates PR or auto-commits
4. Review generated code
5. Add custom hooks if needed: `apps/emergency-mgmt/custom/hooks/newentitys.ts`
6. Deploy

**Updating an Existing Entity:**

1. Edit manifest: `manifests/emergency/Incident.json` (add field, change capability)
2. Commit and push
3. Regeneration happens automatically
4. Review generated code changes
5. Update custom hooks if needed (TypeScript will show errors if signatures changed)
6. Deploy

**Regeneration is Safe:**
- Generated files are completely replaced (expected)
- Custom files are never touched (guaranteed)
- Runtime files you own are preserved (database.ts, middleware.ts, index.ts)
- Runtime composition files are regenerated (server.ts, hooks.ts, migrate.ts)

**Quick Commands:**

```bash
# Regenerate everything for an app
npm run generate:repositories emergency-mgmt
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt
npm run generate:runtime emergency-mgmt

# Rebuild and test
cd apps/emergency-mgmt
npm run build
npm run typecheck
npm run test

# Deploy
npm run docker:build
npm run docker:run
```

**Links to:**
- development-patterns-guide.md for generator development
- GitHub workflows for automation details

---

## Visual Diagrams

### 1. Big Picture Flow (Opening)

```
Natural Language Request
    ↓
[DRAFT MODE] Manifest Creation (iterative with user)
    ├─ AI proposes manifest
    ├─ User reviews and modifies
    └─ User confirms
    ↓
Validation (18 checks)
    ├─ no_destructive_patterns
    ├─ no_privilege_escalation
    ├─ entity_name_valid
    ├─ field_types_valid
    └─ ... 14 more checks
    ↓
    ├─→ ❌ REJECT with clear explanation
    ↓ ✅ PASS
Human Approval Gate
    ↓
Code Generation (4 generators run in parallel)
    ├─→ Repository Generator    → IncidentRepository.ts
    ├─→ Route Generator         → incidents.ts
    ├─→ Schema Generator        → Incident.ts
    └─→ Migration Generator     → create_incidents.sql
    ↓
Runtime Composition
    ├─→ server.ts (imports all routers)
    ├─→ hooks.ts (imports all custom hooks)
    └─→ migrate.ts (runs all migrations)
    ↓
Customization (optional)
    └─→ Add hooks in /custom/hooks/
    ↓
Build & Deploy
    ├─→ npm run build
    ├─→ Docker build
    └─→ Deploy to environment
    ↓
Running Application (complete REST API)
    ├─→ GET /api/incidents (paginated)
    ├─→ POST /api/incidents (with validation)
    ├─→ PATCH /api/incidents/:id (optimistic locking)
    └─→ DELETE /api/incidents/:id (soft delete)
```

---

### 2. Sidecar Pattern (Generation Section)

```
/apps/emergency-mgmt/
│
├── package.json           Standalone deployable unit
├── Dockerfile            Container image
├── .env.example          Configuration template
│
├── /generated/           ⚠️ AUTO-REGENERATED (never edit manually)
│   │
│   ├── /repositories     Database access layer (CRUD + capabilities)
│   │   ├── IncidentRepository.ts
│   │   ├── LocationRepository.ts
│   │   └── ResponderRepository.ts
│   │
│   ├── /routes           Express route handlers (full implementation)
│   │   ├── incidents.ts
│   │   ├── locations.ts
│   │   └── responders.ts
│   │
│   ├── /schemas          Zod validation schemas
│   │   ├── Incident.ts
│   │   ├── Location.ts
│   │   └── Responder.ts
│   │
│   └── /migrations       PostgreSQL DDL
│       ├── create_incidents.sql
│       ├── create_locations.sql
│       └── create_responders.sql
│
├── /custom/              ✅ YOU OWN (never touched by generator)
│   │
│   ├── /hooks            Lifecycle hooks (beforeCreate, afterCreate, etc.)
│   │   ├── incidents.ts
│   │   ├── locations.ts
│   │   └── responders.ts
│   │
│   ├── /validators       Custom business validation
│   │   └── incident-validator.ts
│   │
│   └── /policies         Authorization rules
│       └── incident-policy.ts
│
└── /runtime/             ⚙️ MIXED (some auto-regenerated, some you own)
    │
    ├── server.ts         ⚠️ Auto-regenerated (imports all routers)
    ├── hooks.ts          ⚠️ Auto-regenerated (imports all custom hooks)
    ├── migrate.ts        ⚠️ Auto-regenerated (runs all migrations)
    │
    ├── database.ts       ✅ You own (DB connection configuration)
    ├── middleware.ts     ✅ You own (custom Express middleware)
    └── index.ts          ✅ You own (entry point, startup logic)
```

---

### 3. Request Flow (Customization Section)

```
HTTP Request: POST /api/incidents
    ↓
Express Server (runtime/server.ts)
    ↓
Route Handler (generated/routes/incidents.ts)
    ├─ Parse request body
    ├─ Validate with Zod schema (IncidentSchema)
    ↓
beforeCreate Hook (custom/hooks/incidents.ts) [OPTIONAL]
    ├─ Business validation (e.g., critical → must assign)
    ├─ Data enrichment (e.g., calculate priority)
    ├─ Returns modified data
    ↓
Repository Layer (generated/repositories/IncidentRepository.ts)
    ├─ Build SQL INSERT query
    ├─ Add governance fields (id, created_at, version=1)
    ├─ Execute query with parameters
    ├─ Parse result with Zod schema
    ↓
PostgreSQL Database
    ├─ Schema: emergency_mgmt
    ├─ Table: incidents
    ├─ Validates CHECK constraints
    ├─ Returns inserted row
    ↓
afterCreate Hook (custom/hooks/incidents.ts) [OPTIONAL]
    ├─ Send notifications (email, Slack, SMS)
    ├─ Trigger workflows (auto-escalate if critical)
    ├─ Create audit logs
    ├─ Update related entities
    ↓
HTTP Response: 201 Created
    └─ JSON: { id, title, severity, state, created_at, version, ... }
```

---

### 4. Monorepo Structure (README.md)

```
cohesive-monorepo/
│
├── package.json                 Root workspace configuration
├── package-lock.json
│
├── /src/                        Platform/Governance Code
│   ├── /generators              Code generators
│   │   ├── openapi-generator.ts
│   │   ├── route-generator.ts
│   │   ├── schema-generator.ts
│   │   ├── migration-generator.ts
│   │   ├── repository-generator.ts
│   │   └── runtime-generator.ts
│   ├── /validation              Governance validators (18 checks)
│   └── /pipeline                Multi-agent pipeline (Planner, Validator, etc.)
│
├── /packages/                   Shared Platform Libraries
│   ├── @cohesive/db/
│   │   ├── package.json
│   │   └── src/
│   │       ├── connection.ts    createPool(), query()
│   │       ├── migrations.ts    runMigration()
│   │       └── types.ts         DatabasePool, QueryResult
│   │
│   ├── @cohesive/types/
│   │   ├── package.json
│   │   └── src/
│   │       ├── entity.ts        BaseEntity, AuditableEntity
│   │       ├── errors.ts        ApiError, ValidationError, ConcurrencyError
│   │       └── pagination.ts    PaginatedResult, FindAllFilters
│   │
│   └── @cohesive/validation/
│       ├── package.json
│       └── src/
│           └── schema-helpers.ts Common Zod schemas (uuid, datetime, etc.)
│
├── /apps/                       Generated Applications
│   └── /emergency-mgmt/         Emergency Management App
│       ├── package.json         Dependencies: @cohesive/db, @cohesive/types, etc.
│       ├── Dockerfile
│       ├── /generated/          Auto-generated code
│       ├── /custom/             Human extensions
│       └── /runtime/            Composition layer
│
├── /docs/                       Documentation
│   ├── README.md                Hub
│   ├── application-lifecycle-guide.md   ← NEW (this document)
│   ├── development-patterns-guide.md
│   ├── workflow-development-guide.md
│   └── app-customization-guide.md
│
└── /manifests/                  Entity Manifests (source of truth)
    └── /emergency/
        ├── Incident.json
        ├── Location.json
        └── Responder.json
```

---

## Running Example Strategy

### Consistent Entity Usage

Throughout the guide, we use the **Emergency Management System** as the running example with three core entities:

1. **Incident** - Main workflow entity
   - Fields: title, severity, state, assigned_to, priority
   - Capabilities: audit, assignment, lifecycle
   - States: new → assigned → in_progress → resolved → closed

2. **Location** - Reference data
   - Fields: name, address, lat, lon, type
   - Capabilities: audit
   - Simple CRUD (no lifecycle)

3. **Responder** - User/team entity
   - Fields: name, email, phone, role, status
   - Capabilities: audit, assignment
   - Shows user-related patterns

### Progressive Complexity

**Section 1 (Manifests):** Show Incident.json in full with all fields and capabilities

**Section 2 (Validation):** Show Incident.json passing all 18 checks, show "User.json" being rejected

**Section 3 (Generation):** Show complete generated code for Incident:
- IncidentRepository.ts (40 lines)
- incidents.ts routes (30 lines)
- Incident.ts schema (20 lines)
- create_incidents.sql (25 lines)

**Section 4 (Customization):** Show real business logic for Incident:
- Critical incidents must be assigned
- Auto-calculate priority
- Send notifications on creation

**Section 5 (Deployment):** Show curl commands creating and querying incidents

### Code Snippet Quality

- Show complete, runnable code (not pseudocode)
- Use syntax highlighting (```typescript, ```sql)
- Add inline comments explaining governance patterns
- Keep snippets focused (20-40 lines)
- Include expected output/responses

---

## README.md Updates

### New Section: "🚀 Start Here" (After Quick Start)

```markdown
## 🚀 Start Here

**Want to understand how this platform works?**

Read the [Application Lifecycle Guide](./docs/application-lifecycle-guide.md) - a complete walkthrough from manifest to deployed application.

**Your role:**
- 👨‍💻 **Developer** - Building apps on the platform → Start with lifecycle guide
- 🔒 **Security/Compliance** - Evaluating safety → Jump to [validation section](./docs/application-lifecycle-guide.md#governance--validation)
- 🏗️ **Architect** - Understanding system design → Review [code generation section](./docs/application-lifecycle-guide.md#code-generation-magic)
- 🤖 **AI Assistant** - Read [CLAUDE.md](./CLAUDE.md) first for governance rules
```

### Update Section: "Development Progress" (Rename from "Implementation Plans")

```markdown
## Development Progress

### Completed Implementations ✅

**[OpenAPI Generator Implementation](./plans/2026-01-27-openapi-generator-implementation.md)**
- Status: ✅ Complete (20 tasks)
- Output: OpenAPI 3.1 specs with pattern engine
- Tests: 14 passing
- Generates: `apps/{app}/generated/openapi/*.yaml` (one file per entity)

**[Route Generator Implementation](./plans/2026-01-27-openapi-generator-implementation.md)**
- Status: ✅ Complete (part of automation workflows)
- Output: Full Express handlers with hook integration
- Tests: 6 passing
- Generates: `apps/{app}/generated/routes/*.ts` (one file per entity)

**[Schema Generator Implementation](./plans/2026-01-27-automation-workflows-implementation.md)**
- Status: ✅ Complete
- Output: Zod validation schemas with type inference
- Tests: 4 passing
- Generates: `apps/{app}/generated/schemas/*.ts` (one file per entity)

**[Migration Generator Implementation](./plans/2026-01-27-automation-workflows-implementation.md)**
- Status: ✅ Complete
- Output: PostgreSQL DDL with governance patterns
- Tests: 5 passing
- Generates: `apps/{app}/generated/migrations/*.sql` (one file per entity)

**[Repository Generator](./plans/2026-01-27-deployable-app-runtime-implementation.md)**
- Status: ✅ Design complete, ready for implementation
- Output: Database access layer with CRUD + capabilities
- Generates: `apps/{app}/generated/repositories/*.ts` (one file per entity)

**[Runtime Composition Generator](./plans/2026-01-27-deployable-app-runtime-implementation.md)**
- Status: ✅ Design complete, ready for implementation
- Output: Server composition, hook registration, migration runner
- Generates: `apps/{app}/runtime/*.ts`

**[Automation Workflows](./plans/2026-01-27-automation-workflows-implementation.md)**
- Status: ✅ Complete
- Workflows: generate-code.yml, validate.yml, create-pr-from-manifests.yml
- Automation: Manifest changes → validation → generation → PR

**[Sidecar Architecture Migration](./plans/2026-01-27-sidecar-architecture-migration.md)**
- Status: ✅ Complete
- Achievement: Proper separation of governance (src/) and application (apps/) code
- Structure: apps/{app}/generated/ vs apps/{app}/custom/

### Current Phase ⏳

**Phase 3.5: Complete Application Runtime**
- Implementing: Deployable app runtime (17 tasks planned)
- Goal: Transform generated code into fully deployable, working applications
- Expected: Complete CRUD with database, hooks system, Docker deployment
- Test Target: 420+ total tests (396 platform + 24+ new generator tests)

### Example Application

**Emergency Management System** (8 entities, 75 endpoints)
- Manifests: `manifests/emergency/*.json`
- Generated app: `apps/emergency-mgmt/`
- Status: Code generation complete, runtime implementation in progress
```

### New Section: "Monorepo Structure" (After Architecture & Design)

```markdown
## Monorepo Structure

This codebase uses **npm workspaces** for monorepo management:

```
cohesive-monorepo/
├── /packages/              Shared platform libraries
│   ├── @cohesive/db       PostgreSQL connection, migrations
│   ├── @cohesive/types    BaseEntity, errors, pagination
│   └── @cohesive/validation  Common Zod schemas
├── /src/                   Platform/governance code
└── /apps/                  Generated applications
    └── /emergency-mgmt    Example: Emergency management app
```

**Key Benefits:**
- Shared code reuse across all apps
- Type safety with TypeScript across packages
- Fast local development (instant workspace linking)
- Atomic changes (update shared package + all apps in one PR)

**Learn more:** See [Monorepo Structure in CLAUDE.md](../CLAUDE.md#monorepo-structure) for complete documentation.
```

### Update Section: "Generator Architecture"

```markdown
## Generator Architecture

### Completed Generators (6 total)

**1. OpenAPI Generator** ✅
- Input: `manifests/**/*.json`
- Output: `apps/{app}/generated/openapi/*.yaml` (one file per entity)
- Patterns: CRUD (5), Lifecycle (N), Capabilities (M)
- Tests: 14 passing
- CLI: `npm run generate:openapi <app-name>`

**2. Route Generator** ✅
- Input: `manifests/**/*.json`
- Output: `apps/{app}/generated/routes/*.ts` (one file per entity)
- Patterns: Full Express handlers with hook integration
- Tests: 6 passing
- CLI: `npm run generate:routes <app-name>`

**3. Schema Generator** ✅
- Input: `manifests/**/*.json`
- Output: `apps/{app}/generated/schemas/*.ts` (one file per entity)
- Patterns: Zod validation with type inference
- Tests: 4 passing
- CLI: `npm run generate:schemas <app-name>`

**4. Migration Generator** ✅
- Input: `manifests/**/*.json`
- Output: `apps/{app}/generated/migrations/*.sql` (one file per entity)
- Patterns: PostgreSQL DDL with governance columns
- Tests: 5 passing
- CLI: `npm run generate:migrations <app-name>`

**5. Repository Generator** 📋
- Input: `manifests/**/*.json`
- Output: `apps/{app}/generated/repositories/*.ts` (one file per entity)
- Patterns: CRUD + optimistic locking + capability methods
- Status: Design complete, implementation planned
- CLI: `npm run generate:repositories <app-name>`

**6. Runtime Generator** 📋
- Input: All manifests for an app
- Output: `apps/{app}/runtime/*.ts` (server, hooks, migrations)
- Patterns: Composition layer with auto-imports
- Status: Design complete, implementation planned
- CLI: `npm run generate:runtime <app-name>`

### Generator Pattern

All generators follow the same architecture:

```typescript
// 1. Generator Class
export class XxxGenerator {
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${manifest.entity}.ts`,
      content: this.generateForEntity(manifest),
    }));
  }
}

// 2. CLI Tool
async function main() {
  const appName = process.argv[2]; // Required
  const generator = new XxxGenerator(manifests);
  const files = generator.generateFiles();

  // Write to apps/{app}/generated/
  for (const file of files) {
    await writeFile(join('apps', appName, 'generated', 'xxx', file.filename), file.content);
  }
}

// 3. npm Script
{ "generate:xxx": "tsx src/generators/xxx-cli.ts" }

// 4. GitHub Actions
- run: npm run generate:xxx <app-name>
```

**Key Principle:** One file per entity, not monolithic files.

**Learn more:** See [Development Patterns Guide](./development-patterns-guide.md) for detailed generator development patterns.
```

### Update Section: "Automation Pipeline"

```markdown
## Automation Pipeline

### Current State

**Completed:**
- ✅ OpenAPI Generator + CLI (per-entity YAML files)
- ✅ Route Generator + CLI (per-entity TypeScript handlers)
- ✅ Schema Generator + CLI (per-entity Zod schemas)
- ✅ Migration Generator + CLI (per-entity SQL DDL)
- ✅ All CLIs use apps/{app}/generated/ structure
- ✅ GitHub workflows for automation
- ✅ Sidecar architecture (generated/ vs custom/)

**In Progress:**
- ⏳ Repository Generator (database access layer)
- ⏳ Runtime Generator (composition layer)

**Planned:**
- 📋 Test generator (integration tests from OpenAPI)
- 📋 Client SDK generators (TypeScript, Python)

### Pipeline Flow

```
1. Manifest Change (git commit to manifests/*.json)
   ↓
2. GitHub Actions Trigger (path filter)
   ↓
3. Generate All Artifacts (per-entity files)
   ├─→ OpenAPI Specs (apps/{app}/generated/openapi/*.yaml)
   ├─→ Routes (apps/{app}/generated/routes/*.ts)
   ├─→ Schemas (apps/{app}/generated/schemas/*.ts)
   ├─→ Migrations (apps/{app}/generated/migrations/*.sql)
   ├─→ Repositories (apps/{app}/generated/repositories/*.ts) [planned]
   └─→ Runtime (apps/{app}/runtime/*.ts) [planned]
   ↓
4. Run Validation
   ├─→ Tests (npm run test:run)
   ├─→ Type Check (npm run build)
   └─→ Lint (npm run lint)
   ↓
5. Commit Generated Code (auto-commit with [skip ci])
   ↓
6. Create PR (manual or automated)
   ↓
7. Human Review & Merge
```

### Test Coverage

**Current:** 396 tests passing
- Platform/governance: 367 tests
- Generator tests: 29 tests (14 OpenAPI + 6 routes + 4 schemas + 5 migrations)

**Target:** 420+ tests when runtime implementation complete
```

---

## Cross-References & Navigation

### In application-lifecycle-guide.md

Each major section ends with "Learn More" links:

**Manifests section:**
- → [Cohesive Taxonomy](./cohesive-taxonomy.md) - Complete capability catalog
- → [Example manifests](../manifests/emergency/) - Real manifest examples

**Validation section:**
- → [CLAUDE.md](../CLAUDE.md) - Complete validation rules
- → [Validator implementation](../src/validation/) - Code that enforces rules

**Generation section:**
- → [Development Patterns Guide](./development-patterns-guide.md) - For generator developers
- → [Generator implementations](../src/generators/) - Source code

**Customization section:**
- → [App Customization Guide](./app-customization-guide.md) - Detailed hook patterns
- → [Example hooks](../apps/emergency-mgmt/custom/hooks/) - Real implementations

**Deployment section:**
- → [Workflow Development Guide](./workflow-development-guide.md) - CI/CD details
- → [GitHub workflows](../.github/workflows/) - Automation pipelines

### In README.md

**Audience-based navigation:**
- Developers → application-lifecycle-guide.md
- Security → application-lifecycle-guide.md#governance--validation
- Architects → application-lifecycle-guide.md#code-generation-magic
- Generator developers → development-patterns-guide.md
- AI assistants → CLAUDE.md

### Consistency

**Terminology:** Use cohesive-taxonomy.md as source of truth
- Entity, Manifest, Capability (not "model", "config", "feature")
- Repository, Route, Schema (not "DAO", "controller", "validator")
- Sidecar pattern (not "template pattern")

**Examples:** Use emergency management consistently
- Incident, Location, Responder entities
- Same field names across docs
- Same manifest structure

**File paths:** Reference actual paths
- `apps/emergency-mgmt/generated/repositories/IncidentRepository.ts`
- `manifests/emergency/Incident.json`
- Not generic paths like `apps/{app}/...` in examples

**Code style:** Consistent formatting
- TypeScript with explicit types
- Comments explaining governance patterns
- 20-40 line focused snippets

### Update Timestamps

All modified docs get:
```markdown
**Last Updated:** 2026-01-27
**Changes:** Added runtime implementation documentation
```

---

## Implementation Approach

### Documentation Writing

1. **Create application-lifecycle-guide.md** (primary task)
   - Follow section breakdown exactly
   - Use emergency management examples throughout
   - Include all diagrams
   - Add cross-references
   - Target: 800-1000 lines

2. **Update README.md**
   - Add "🚀 Start Here" section
   - Rename/update "Development Progress"
   - Add "Monorepo Structure" overview
   - Update "Generator Architecture"
   - Update "Automation Pipeline"

3. **Add cross-references**
   - Update existing guides to link to new lifecycle guide
   - Ensure consistent navigation

4. **Commit and validate**
   - Commit with clear message
   - Review all links work
   - Verify examples are accurate

### Success Criteria

Documentation update is successful when:
- ✅ application-lifecycle-guide.md explains complete workflow (manifest → deployed app)
- ✅ README.md accurately reflects current state (completed generators, test counts)
- ✅ All diagrams are present and accurate
- ✅ Cross-references work (no broken links)
- ✅ Running example (emergency management) used consistently
- ✅ Code snippets are complete and runnable
- ✅ Multiple audiences can navigate effectively (developers, security, architects)
- ✅ Timestamps updated on all modified docs

---

## Open Questions

1. **Deployment examples** - Should we show Kubernetes/Cloud Run deployment configs or keep Docker-only?
2. **Video/screenshots** - Would visual walkthroughs enhance the documentation?
3. **Interactive tutorial** - Should we create a step-by-step tutorial in addition to the guide?
4. **API documentation** - Should we generate API docs from OpenAPI specs and link them?
5. **Troubleshooting section** - Common issues and solutions in lifecycle guide?

---

## References

- [Deployable App Runtime Design](./2026-01-27-deployable-app-runtime-design.md)
- [Deployable App Runtime Implementation](./2026-01-27-deployable-app-runtime-implementation.md)
- [OpenAPI Governance Patterns Design](./2026-01-27-openapi-governance-patterns-design.md)
- [Sidecar Architecture Migration](./2026-01-27-sidecar-architecture-migration.md)
- [Current README.md](../README.md)
- [CLAUDE.md](../../CLAUDE.md)
- [App Customization Guide](../app-customization-guide.md)
