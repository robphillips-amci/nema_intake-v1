# Deployable Application Runtime Design

**Date:** 2026-01-27
**Goal:** Transform generated code into fully deployable, working API applications
**Scope:** Emergency Management app as first implementation

---

## Problem Statement

Currently, the automation pipeline generates:
- ✅ OpenAPI specifications (per-entity YAML files)
- ✅ Express route handlers (with TODO stubs)
- ✅ Zod validation schemas
- ✅ PostgreSQL DDL migrations

**The Gap:** Generated routes have `// TODO: Implement` stubs. They don't connect to a database or implement business logic. Apps are not deployable.

**The Goal:** Generate complete, working applications that can be deployed independently with:
- Full CRUD implementation connected to PostgreSQL
- Hook system for custom business logic
- Standalone Express server per app
- Container images ready to deploy

---

## Architecture Overview

### High-Level Structure

```
Monorepo Root
├── /packages                    # Shared platform libraries
│   ├── @cohesive/db            # PostgreSQL connection pool
│   ├── @cohesive/types         # Shared TypeScript types
│   └── @cohesive/validation    # Validation utilities
│
├── /src                        # Platform/governance code
│   ├── /generators             # Code generators
│   ├── /validation             # Manifest validators
│   └── /pipeline               # Multi-agent pipeline
│
└── /apps                       # Generated applications
    └── /emergency-mgmt         # Emergency management app
        ├── package.json        # Standalone deployable unit
        ├── Dockerfile          # Container image
        ├── .env.example        # Config template
        │
        ├── /generated          # Auto-generated (never edit)
        │   ├── /routes         # Express route handlers
        │   ├── /schemas        # Zod validation schemas
        │   ├── /repositories   # Database access layer
        │   └── /migrations     # SQL DDL files
        │
        ├── /custom             # Human-written extensions
        │   ├── /hooks          # Lifecycle hooks
        │   ├── /validators     # Business rules
        │   └── /policies       # Authorization logic
        │
        └── /runtime            # Composition layer
            ├── server.ts       # ⚠️ Auto-generated (imports routers)
            ├── hooks.ts        # ⚠️ Auto-generated (registers hooks)
            ├── migrate.ts      # ⚠️ Auto-generated (runs migrations)
            ├── database.ts     # ✅ Generated once (DB connection)
            ├── middleware.ts   # ✅ Generated once (custom middleware)
            └── index.ts        # ✅ Generated once (entry point)
```

### Key Design Principles

1. **PostgreSQL Schemas for Isolation**
   - Same database, separate schemas per app
   - `emergency_mgmt` schema for emergency management app
   - Schema-aware connection pooling

2. **Standalone Deployable Apps**
   - Each app in `/apps` is a complete deployable unit
   - Own `package.json`, `Dockerfile`, config
   - Can be deployed independently

3. **Shared Platform Libraries**
   - Monorepo with npm workspaces
   - Apps import `@cohesive/db`, `@cohesive/types`, etc.
   - Clean boundaries, proper versioning

4. **Sidecar Pattern Enforcement**
   - `/generated` - Auto-regenerated, never manually edit
   - `/custom` - Human extensions, never touched by generator
   - `/runtime` - Composition layer (some files regenerated, some owned by developer)

---

## Request Flow & Data Access

### HTTP Request Flow

```
HTTP Request: POST /incidents
    ↓
[1] Express Router (generated/routes/incidents.ts)
    ├─ Parse request body
    ├─ Validate with Zod schema (IncidentSchema)
    ├─ Call beforeCreate hook (custom/hooks/incidents.ts) [OPTIONAL]
    ↓
[2] Repository Layer (generated/repositories/IncidentRepository.ts)
    ├─ Build SQL query for emergency_mgmt.incidents table
    ├─ Handle optimistic locking (version field)
    ├─ Execute query using @cohesive/db pool
    ├─ Return typed Incident entity
    ↓
[3] After Hook (custom/hooks/incidents.ts) [OPTIONAL]
    ├─ Send notifications, trigger workflows, audit
    ↓
[4] Response
    └─ Return JSON to client with 201 status
```

### Repository Pattern

**Repository Class Structure:**

```typescript
// Generated: apps/emergency-mgmt/generated/repositories/IncidentRepository.ts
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
    // Handles pagination, sorting, filtering
    // WHERE clauses built from filters
    // Returns { data: [], meta: { page, limit, total } }
  }

  async findById(id: string): Promise<Incident | null> {
    const result = await this.db.query(
      'SELECT * FROM emergency_mgmt.incidents WHERE id = $1 AND deleted_at IS NULL',
      [id]
    );
    return result.rows[0] ? IncidentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Incident>): Promise<Incident> {
    // Handles optimistic locking:
    // WHERE id = $1 AND version = $2
    // If version mismatch, throws ConcurrencyError
    // Increments version on success
  }

  async delete(id: string): Promise<void> {
    // Soft delete: SET deleted_at = NOW()
  }

  // Capability-specific methods (if applicable):
  async findByState(state: string): Promise<Incident[]> {
    // For lifecycle capability
  }

  async findAssignedTo(userId: string): Promise<Incident[]> {
    // For assignment capability
  }
}
```

**Why Repository Pattern:**
- Full control over SQL (needed for governance patterns)
- Embeds optimistic locking, audit fields, soft deletes
- Easy to add capability-specific queries
- No ORM dependencies or limitations
- Matches platform's existing PostgreSQL patterns

### Hook System

**Hook Integration:**

```typescript
// Generated: apps/emergency-mgmt/generated/routes/incidents.ts
incidentRouter.post('/incidents', async (req, res, next) => {
  try {
    // Validate request
    const validated = IncidentSchema.parse(req.body);

    // Call beforeCreate hook if exists
    const modified = await hooks.incidents.beforeCreate?.(validated) ?? validated;

    // Create in database
    const incident = await repositories.incident.create(modified);

    // Call afterCreate hook if exists
    await hooks.incidents.afterCreate?.(incident);

    // Return response
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
});
```

**Custom Hook Example:**

```typescript
// Custom (optional): apps/emergency-mgmt/custom/hooks/incidents.ts
export async function beforeCreate(data: CreateIncident): Promise<CreateIncident> {
  // Add custom validation
  if (data.severity === 'critical' && !data.assigned_to) {
    throw new ValidationError('Critical incidents must be assigned immediately');
  }

  // Enrich data
  data.priority = calculatePriority(data);

  return data;
}

export async function afterCreate(incident: Incident): Promise<void> {
  // Send notifications
  await notificationService.sendIncidentCreated(incident);

  // Trigger escalation for critical incidents
  if (incident.severity === 'critical') {
    await escalationService.autoEscalate(incident);
  }
}
```

**Hook Benefits:**
- ✅ Generated routes work immediately (hooks optional)
- ✅ Extension points without editing generated code
- ✅ Follows sidecar pattern (custom logic in `/custom`)
- ✅ Hooks never get overwritten by regeneration

---

## Code Generation Strategy

### New Generators Required

#### 1. Repository Generator (NEW)

**Input:** EntityManifest
**Output:** `apps/{app}/generated/repositories/{entity}Repository.ts`

**Generates:**
- `create(data)` - INSERT with governance fields
- `findAll(filters)` - SELECT with pagination, sorting, filtering
- `findById(id)` - SELECT single record
- `update(id, version, data)` - UPDATE with optimistic locking
- `delete(id)` - Soft delete (SET deleted_at)

**Capability-Specific Methods:**
- Lifecycle: `findByState(state)`, `transitionState(id, from, to)`
- Assignment: `findAssignedTo(userId)`, `assignTo(id, userId)`
- Escalation: `findEscalated()`, `escalate(id, reason)`
- SLA: `findBreached()`, `updateSlaStatus(id, status)`

**Governance Patterns Embedded:**
- Optimistic locking (version field)
- Soft deletes (deleted_at field)
- Audit fields (created_at, updated_at, created_by, updated_by)
- Tenant isolation (tenant_id in all queries)

#### 2. Runtime Composition Generator (NEW)

**Input:** App name + all manifests
**Output:** `apps/{app}/runtime/*.ts`

**Generated Files:**

**⚠️ Auto-Generated (Regenerated on manifest changes):**

- `server.ts` - Express app that imports all routers
  ```typescript
  import { incidentRouter } from '../generated/routes/incidents.js';
  import { locationRouter } from '../generated/routes/locations.js';
  // ... imports for all entities

  export function createApp() {
    const app = express();
    app.use('/api', incidentRouter);
    app.use('/api', locationRouter);
    // ... register all routers
    return app;
  }
  ```

- `hooks.ts` - Scans and registers all hooks
  ```typescript
  import * as incidentHooks from '../custom/hooks/incidents.js';
  import * as locationHooks from '../custom/hooks/locations.js';

  export const hooks = {
    incidents: incidentHooks,
    locations: locationHooks,
    // ... all entities
  };
  ```

- `migrate.ts` - Runs all migrations
  ```typescript
  import { migration001 } from '../generated/migrations/create_incidents.js';
  import { migration002 } from '../generated/migrations/create_locations.js';

  export async function runMigrations() {
    await runMigration('emergency_mgmt', migration001);
    await runMigration('emergency_mgmt', migration002);
    // ... all migrations
  }
  ```

**✅ Generated Once (Developer owns after creation):**

- `database.ts` - Database connection
  ```typescript
  import { createPool } from '@cohesive/db/connection';

  export const pool = createPool({
    schema: 'emergency_mgmt',
    connectionString: process.env.DATABASE_URL,
  });
  ```

- `index.ts` - Entry point
  ```typescript
  import { startServer } from './server.js';
  import { runMigrations } from './migrate.js';

  async function main() {
    if (process.env.RUN_MIGRATIONS !== 'false') {
      await runMigrations();
    }
    await startServer();
  }

  main();
  ```

- `middleware.ts` - Custom Express middleware
  ```typescript
  // Developer adds custom middleware here
  export function customMiddleware(req, res, next) {
    // Custom logic
    next();
  }
  ```

#### 3. Enhanced Route Generator (MODIFY EXISTING)

**Current:** Generates TODO stubs
**New:** Generates full implementation with hook integration

**Changes:**
- Import repositories and hooks
- Implement full CRUD operations
- Call beforeCreate/afterCreate hooks
- Handle errors with try/catch
- Return proper HTTP status codes

**Example Output:**

```typescript
import { Router } from 'express';
import { IncidentSchema } from '../schemas/incident.js';
import { repositories } from '../../runtime/repositories.js';
import { hooks } from '../../runtime/hooks.js';

export const incidentRouter = Router();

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

incidentRouter.get('/incidents', async (req, res, next) => {
  try {
    const { page = 1, limit = 50, sort, ...filters } = req.query;
    const result = await repositories.incident.findAll({ page, limit, sort, filters });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ... rest of CRUD + lifecycle + capability routes
```

#### 4. Package Configuration Generator (NEW)

**Input:** App name
**Output:** `apps/{app}/package.json`, `tsconfig.json`, `Dockerfile`, `.env.example`

**Runs:** Once per app (not regenerated)

**Generates:**

- `package.json` with dependencies and scripts
- `tsconfig.json` extending root config
- `Dockerfile` for containerization
- `.env.example` with required environment variables

---

## Shared Platform Packages

### Package Structure

```
/packages
  /@cohesive/db
    /src
      connection.ts        # createPool(), query(), withTransaction()
      migrations.ts        # runMigration(), trackMigrationState()
      transactions.ts      # Transaction helpers
      types.ts            # DatabasePool, QueryResult types
    package.json
    tsconfig.json

  /@cohesive/types
    /src
      entity.ts           # BaseEntity, AuditableEntity interfaces
      errors.ts           # ApiError, ValidationError, etc.
      http.ts             # Request/Response types
      pagination.ts       # PaginatedResult, Filters types
    package.json

  /@cohesive/validation
    /src
      schema-helpers.ts   # Common Zod schemas (uuid, datetime)
      validators.ts       # Custom validators
    package.json
```

### Workspace Configuration

```json
// Root package.json
{
  "name": "cohesive-monorepo",
  "private": true,
  "workspaces": [
    "packages/*",
    "apps/*"
  ],
  "scripts": {
    "build:packages": "npm run build --workspaces --if-present",
    "build:apps": "npm run build --workspace=emergency-mgmt"
  }
}

// apps/emergency-mgmt/package.json
{
  "name": "emergency-mgmt",
  "version": "1.0.0",
  "type": "module",
  "dependencies": {
    "@cohesive/db": "workspace:*",
    "@cohesive/types": "workspace:*",
    "@cohesive/validation": "workspace:*",
    "express": "^5.2.1",
    "zod": "^4.3.5"
  },
  "scripts": {
    "build": "tsc",
    "start": "node dist/runtime/index.js",
    "dev": "tsx watch runtime/index.ts",
    "migrate": "tsx runtime/migrate.ts"
  }
}
```

### @cohesive/db Implementation

**Connection Management:**

```typescript
// packages/@cohesive/db/src/connection.ts
import { Pool } from 'pg';

export interface PoolConfig {
  schema: string;
  connectionString: string;
  max?: number;
}

export function createPool(config: PoolConfig): Pool {
  const pool = new Pool({
    connectionString: config.connectionString,
    max: config.max || 20,
  });

  // Set search_path to app schema
  pool.on('connect', (client) => {
    client.query(`SET search_path TO ${config.schema}, public`);
  });

  return pool;
}

export async function query(pool: Pool, sql: string, params?: any[]) {
  const client = await pool.connect();
  try {
    return await client.query(sql, params);
  } finally {
    client.release();
  }
}
```

**Migration Management:**

```typescript
// packages/@cohesive/db/src/migrations.ts
export interface Migration {
  id: string;
  sql: string;
}

export async function runMigration(pool: Pool, schema: string, migration: Migration) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.schema_migrations (
      id VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP DEFAULT NOW()
    )
  `);

  const exists = await pool.query(
    `SELECT id FROM ${schema}.schema_migrations WHERE id = $1`,
    [migration.id]
  );

  if (exists.rows.length === 0) {
    await pool.query('BEGIN');
    try {
      await pool.query(migration.sql);
      await pool.query(
        `INSERT INTO ${schema}.schema_migrations (id) VALUES ($1)`,
        [migration.id]
      );
      await pool.query('COMMIT');
      console.log(`✓ Applied migration: ${migration.id}`);
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
  }
}
```

---

## Deployment Strategy

### Per-App Dockerfile

```dockerfile
# apps/emergency-mgmt/Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace root and dependencies
COPY package.json package-lock.json ./
COPY packages ./packages
COPY apps/emergency-mgmt ./apps/emergency-mgmt

# Install all dependencies
RUN npm ci

# Build shared packages first
RUN npm run build --workspace=@cohesive/db
RUN npm run build --workspace=@cohesive/types
RUN npm run build --workspace=@cohesive/validation

# Build the app
WORKDIR /app/apps/emergency-mgmt
RUN npm run build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy built artifacts
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/emergency-mgmt/dist ./dist
COPY --from=builder /app/apps/emergency-mgmt/package.json ./package.json
COPY --from=builder /app/apps/emergency-mgmt/node_modules ./node_modules

# Set environment
ENV NODE_ENV=production
EXPOSE 3001

# Run migrations on startup, then start server
CMD ["node", "dist/runtime/index.js"]
```

### Environment Configuration

```bash
# apps/emergency-mgmt/.env.example
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/cohesive
DATABASE_SCHEMA=emergency_mgmt

# Server
PORT=3001
NODE_ENV=production

# Features
RUN_MIGRATIONS=true
LOG_LEVEL=info

# Optional: External services
NOTIFICATION_SERVICE_URL=
ESCALATION_SERVICE_URL=
```

### Application Scripts

```json
{
  "scripts": {
    "build": "tsc",
    "start": "node dist/runtime/index.js",
    "dev": "tsx watch runtime/index.ts",
    "migrate": "tsx runtime/migrate.ts",
    "docker:build": "docker build -t emergency-mgmt:latest .",
    "docker:run": "docker run -p 3001:3001 --env-file .env emergency-mgmt:latest"
  }
}
```

---

## Automation Workflows

### New Workflows Required

#### 1. Generate Runtime & Repositories

```yaml
# .github/workflows/generate-runtime.yml
name: Generate App Runtime

on:
  push:
    paths:
      - 'manifests/**/*.json'
  workflow_dispatch:
    inputs:
      app_name:
        required: true

jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci

      # Generate repositories
      - run: npm run generate:repositories emergency-mgmt

      # Regenerate runtime composition files
      - run: npm run generate:runtime emergency-mgmt

      # Commit changes
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add apps/emergency-mgmt/generated/repositories/
          git add apps/emergency-mgmt/runtime/server.ts
          git add apps/emergency-mgmt/runtime/hooks.ts
          git add apps/emergency-mgmt/runtime/migrate.ts
          git diff --quiet || git commit -m "chore: regenerate runtime for emergency-mgmt [skip ci]"
          git push
```

#### 2. Build & Test App

```yaml
# .github/workflows/build-app.yml
name: Build & Test Emergency Management App

on:
  pull_request:
    paths:
      - 'apps/emergency-mgmt/**'
      - 'packages/**'
  push:
    branches: [main]
    paths:
      - 'apps/emergency-mgmt/**'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci

      # Build shared packages
      - run: npm run build:packages

      # Build app
      - run: npm run build --workspace=emergency-mgmt

      # Run app tests
      - run: npm run test --workspace=emergency-mgmt || true

      # Type check
      - run: npm run typecheck --workspace=emergency-mgmt || true
```

#### 3. Deploy App (Optional - CD)

```yaml
# .github/workflows/deploy-app.yml
name: Deploy Emergency Management App

on:
  push:
    branches: [main]
    paths:
      - 'apps/emergency-mgmt/**'
  workflow_dispatch:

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
          # Push to Docker Hub, AWS ECR, etc.
          # docker push emergency-mgmt:${{ github.sha }}

      - name: Deploy to environment
        run: |
          # Deploy to k8s, ECS, Cloud Run, etc.
          # kubectl apply -f deployment.yaml
```

---

## Implementation Phases

### Phase 1: Shared Packages Foundation
1. Create `/packages` directory structure
2. Implement `@cohesive/db` with connection pooling and migrations
3. Implement `@cohesive/types` with shared interfaces
4. Set up npm workspaces
5. Update platform to use shared packages

### Phase 2: Repository Generator
1. Create `RepositoryGenerator` class
2. Generate basic CRUD methods (create, findAll, findById, update, delete)
3. Add optimistic locking support
4. Add capability-specific methods
5. Generate repository index and types
6. Add tests for repository generator

### Phase 3: Runtime Composition Generator
1. Create `RuntimeGenerator` class
2. Generate `server.ts` with router imports
3. Generate `hooks.ts` with hook discovery
4. Generate `migrate.ts` with migration runner
5. Generate one-time files (database.ts, index.ts, middleware.ts)
6. Add regeneration markers and safety checks

### Phase 4: Enhanced Route Generation
1. Update `RouteGenerator` to import repositories
2. Generate full CRUD implementation
3. Add hook integration (beforeCreate, afterCreate, etc.)
4. Add error handling
5. Update all capability routes (lifecycle, assignment, etc.)

### Phase 5: Package & Deployment
1. Create `PackageGenerator` for package.json, Dockerfile
2. Generate environment configuration templates
3. Test Docker build process
4. Document deployment procedures

### Phase 6: Workflows & Automation
1. Create `generate-runtime.yml` workflow
2. Create `build-app.yml` workflow
3. Update existing workflows for new structure
4. Test end-to-end automation

### Phase 7: Testing & Documentation
1. Test full flow: manifest → generation → build → deploy
2. Write developer guide for app customization
3. Document hook system with examples
4. Create deployment runbook

---

## Success Criteria

A successful implementation means:

1. **Deployable Application**
   - ✅ `docker build` produces working container
   - ✅ Container starts and listens on PORT
   - ✅ Migrations run automatically on startup
   - ✅ All CRUD endpoints return real data from database

2. **Working CRUD Operations**
   - ✅ POST /incidents creates records in emergency_mgmt.incidents
   - ✅ GET /incidents returns paginated results
   - ✅ GET /incidents/:id returns single record
   - ✅ PATCH /incidents/:id updates with optimistic locking
   - ✅ DELETE /incidents/:id performs soft delete

3. **Extensibility**
   - ✅ Hooks in /custom work without editing generated code
   - ✅ Regeneration doesn't overwrite custom code
   - ✅ Developer can add custom middleware

4. **Automation**
   - ✅ Manifest changes trigger code generation
   - ✅ Generated code is committed automatically
   - ✅ Apps build successfully in CI
   - ✅ Docker images build successfully

5. **Production Ready**
   - ✅ Environment configuration via .env
   - ✅ Proper error handling
   - ✅ Health check endpoint
   - ✅ Graceful shutdown

---

## Open Questions & Future Considerations

1. **Authentication/Authorization:** How should apps handle auth? Shared @cohesive/auth package?
2. **Multi-tenancy:** Should tenant_id filtering be automatic in repositories?
3. **Observability:** Logging, metrics, tracing - shared package or per-app?
4. **Testing:** Should we generate integration tests for repositories?
5. **Versioning:** How do we handle breaking changes in shared packages?
6. **Development Experience:** Hot reload in dev mode? Database seeding scripts?

---

## References

- [Sidecar Pattern Design](./2026-01-27-openapi-governance-patterns-design.md)
- [Automation Workflows Implementation](./2026-01-27-automation-workflows-implementation.md)
- [CLAUDE.md Code Separation Rules](../../CLAUDE.md)
