# Monorepo Structure Guide

This codebase uses **npm workspaces** for monorepo management. Understanding this structure is critical for proper dependency management and code organization.

---

## Directory Structure

```
cohesive-monorepo/
├── package.json                    # Root - defines workspaces
├── package-lock.json
│
├── /src                            # Platform/governance code
│   ├── /generators                 # Code generators
│   ├── /validation                 # Validators
│   └── /pipeline                   # Multi-agent pipeline
│
├── /packages                       # Shared platform libraries
│   ├── @cohesive/db/               # Database utilities
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── connection.ts       # createPool(), query()
│   │   │   ├── migrations.ts       # runMigration()
│   │   │   └── types.ts
│   │   └── dist/                   # Built artifacts
│   │
│   ├── @cohesive/types/            # Shared TypeScript types
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── entity.ts           # BaseEntity, AuditableEntity
│   │   │   ├── errors.ts           # ApiError, ValidationError
│   │   │   └── pagination.ts       # PaginatedResult
│   │   └── dist/
│   │
│   ├── @cohesive/validation/       # Validation utilities
│   │   ├── package.json
│   │   ├── src/
│   │   │   └── schema-helpers.ts   # Common Zod schemas
│   │   └── dist/
│   │
│   ├── @cohesive/ui/               # Design system
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── base.css            # Core design tokens
│   │   │   ├── components.css      # Component patterns
│   │   │   └── utilities.css       # Utility classes
│   │   └── README.md
│   │
│   └── @cohesive/mcp/              # MCP integration
│       ├── package.json
│       ├── src/
│       │   ├── server.ts           # initializeMCP()
│       │   ├── chat-endpoint.ts    # createChatEndpoint()
│       │   └── vue/                # Vue components
│       └── README.md
│
└── /apps                           # Generated applications
    └── /emergency-mgmt             # Example app
        ├── package.json            # Depends on @cohesive/* packages
        ├── Dockerfile
        ├── /generated              # Auto-generated code
        ├── /custom                 # Human extensions
        └── /runtime                # Composition layer
```

---

## Root package.json Configuration

```json
{
  "name": "cohesive-monorepo",
  "private": true,
  "workspaces": [
    "packages/@cohesive/*",
    "apps/*"
  ],
  "scripts": {
    "build:packages": "npm run build --workspaces --if-present",
    "build:apps": "npm run build --workspace=emergency-mgmt"
  }
}
```

---

## Shared Package Structure

### @cohesive/db - Database utilities

**Purpose:** PostgreSQL connection pooling and migration management

**Key exports:**
- `createPool()` - Schema-aware connection pooling with `search_path`
- `query()` - Parameterized query execution
- `runMigration()` - Transaction-wrapped migration runner

**Usage:**
```typescript
import { createPool, runMigration } from '@cohesive/db';

const pool = createPool({
  host: 'localhost',
  database: 'myapp',
  schema: 'myapp'
});

await runMigration(pool, migrationSQL);
```

### @cohesive/types - TypeScript interfaces

**Purpose:** Shared type definitions across all packages and apps

**Key exports:**
- Entity base types: `BaseEntity`, `AuditableEntity`, `TenantEntity`
- Error types: `ApiError`, `ValidationError`, `NotFoundError`, `ConflictError`
- Pagination types: `PaginatedResult<T>`, `FindAllFilters`

**Usage:**
```typescript
import type { BaseEntity, PaginatedResult } from '@cohesive/types';

interface Incident extends BaseEntity {
  title: string;
  severity: string;
}

async function getIncidents(): Promise<PaginatedResult<Incident>> {
  // ...
}
```

### @cohesive/validation - Validation helpers

**Purpose:** Common Zod schemas for reuse across apps

**Key exports:**
- Common schemas: `uuidSchema`, `datetimeSchema`, `emailSchema`, `urlSchema`
- Base entity schemas: `baseEntitySchema`, `auditableEntitySchema`

**Usage:**
```typescript
import { baseEntitySchema, uuidSchema } from '@cohesive/validation';
import { z } from 'zod';

const incidentSchema = baseEntitySchema.extend({
  title: z.string().min(1).max(200),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  assignee_id: uuidSchema.optional(),
});
```

### @cohesive/ui - Design system

**Purpose:** Centralized design tokens and component patterns

**Key features:**
- Design tokens (CSS variables for colors, spacing, typography)
- Component patterns (cards, badges, buttons, forms, tables)
- Utility classes (layout, effects, interactions)

**Usage:**
```typescript
// In generated app main.ts
import '@cohesive/ui';
```

**Complete reference:** [packages/@cohesive/ui/README.md](../packages/@cohesive/ui/README.md)

### @cohesive/mcp - MCP integration

**Purpose:** Conversational AI integration for end-user interactions

**Key exports:**
- `initializeMCP()` - Initialize MCP server with OpenAPI discovery
- `createChatEndpoint()` - Express endpoint for chat API
- Vue components: `ChatWidget`

**Usage:**
```typescript
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';

initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: 'http://localhost:3000/api/v1',
});

app.use('/api/chat', createChatEndpoint());
```

**Complete reference:** [packages/@cohesive/mcp/README.md](../packages/@cohesive/mcp/README.md)

---

## Application package.json Example

```json
{
  "name": "emergency-mgmt",
  "version": "1.0.0",
  "type": "module",
  "dependencies": {
    "@cohesive/db": "workspace:*",
    "@cohesive/types": "workspace:*",
    "@cohesive/validation": "workspace:*",
    "@cohesive/ui": "workspace:*",
    "@cohesive/mcp": "workspace:*",
    "express": "^5.2.1",
    "zod": "^3.22.4",
    "vue": "^3.4.21",
    "primevue": "^3.50.0"
  },
  "scripts": {
    "build": "tsc",
    "start": "node dist/runtime/index.js",
    "dev": "tsx watch runtime/index.ts",
    "migrate": "tsx runtime/migrate.ts",
    "up": "docker compose up -d",
    "down": "docker compose down -v"
  }
}
```

**Key points:**
- `workspace:*` - Links to local packages (no npm install needed)
- `type: "module"` - ES modules required
- Dependencies on all relevant `@cohesive/*` packages

---

## Key Benefits

1. **Shared Code Reuse** - All apps use same database connection logic, types, validation
2. **Consistent Versioning** - Shared packages managed in single repo
3. **Fast Local Development** - Workspace linking is instant (no `npm link` needed)
4. **Type Safety** - TypeScript types shared across packages
5. **Atomic Changes** - Change shared package and all apps together in one PR

---

## Working with Workspaces

### Install dependencies for all workspaces

```bash
npm install
```

This installs dependencies for root + all packages + all apps.

### Build all shared packages

```bash
npm run build:packages
```

This runs `npm run build` in all packages that have a build script.

### Build specific app

```bash
npm run build --workspace=emergency-mgmt
```

### Run command in specific workspace

```bash
npm run dev --workspace=emergency-mgmt
```

### Add dependency to specific app

```bash
npm install express --workspace=emergency-mgmt
```

### Add dependency to specific package

```bash
npm install pg --workspace=packages/@cohesive/db
```

---

## Import Patterns

### In generated code

`apps/emergency-mgmt/generated/repositories/IncidentRepository.ts`:

```typescript
import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, BaseEntity } from '@cohesive/types';
import { baseEntitySchema } from '@cohesive/validation';

export class IncidentRepository {
  constructor(private pool: DatabasePool) {}

  async findAll(): Promise<PaginatedResult<Incident>> {
    // ...
  }
}
```

### In app runtime

`apps/emergency-mgmt/runtime/database.ts`:

```typescript
import { createPool } from '@cohesive/db/connection';
import { runMigration } from '@cohesive/db/migrations';

export const pool = createPool({
  host: process.env.DB_HOST || 'localhost',
  database: 'emergency_mgmt',
  schema: 'emergency_mgmt',
});
```

### In app server

`apps/emergency-mgmt/runtime/server.ts`:

```typescript
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';
import express from 'express';

const app = express();

initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: 'http://localhost:3000/api/v1',
});

app.use('/api/chat', createChatEndpoint());
```

---

## Generator Implications

When generating code for apps:

✅ **DO:**
- Import from shared packages (`@cohesive/db`, `@cohesive/types`, etc.)
- Reuse connection pooling, error types, validation schemas
- Use workspace dependencies in generated `package.json`

❌ **DON'T:**
- Duplicate shared code in generated files
- Write database connection logic in generated code
- Copy-paste type definitions

**Example: Generated Repository**

```typescript
// ✅ CORRECT: Import from shared package
import type { DatabasePool, PaginatedResult } from '@cohesive/types';

// ❌ WRONG: Duplicate type definition
interface PaginatedResult<T> {
  data: T[];
  total: number;
  // ...
}
```

---

## Build Order

When building the monorepo, order matters:

1. **Build shared packages first:** `npm run build:packages`
2. **Then build apps:** `npm run build --workspace=<app-name>`

This order is enforced in:

- **Docker builds** - Multi-stage builds shared packages first
- **GitHub Actions** - `build:packages` step before `build:apps`
- **Local development** - Run `build:packages` when changing shared code

**Why this matters:**
- Apps depend on built artifacts in `packages/@cohesive/*/dist/`
- TypeScript types must be compiled before apps can import them
- Generated code references shared types

---

## Testing Implications

Tests can import from any workspace:

```typescript
// tests/integration/app-generation.test.ts
import { createPool } from '@cohesive/db';
import type { BaseEntity } from '@cohesive/types';

describe('App Generation', () => {
  let pool: DatabasePool;

  beforeAll(async () => {
    pool = createPool({ database: 'test_db', schema: 'test_schema' });
  });

  it('should generate repository with correct types', () => {
    // Test can use shared types and utilities
  });
});
```

---

## When Adding New Shared Packages

1. **Create directory:** `/packages/@cohesive/<name>/`
2. **Add `package.json`:**
   ```json
   {
     "name": "@cohesive/<name>",
     "version": "1.0.0",
     "type": "module",
     "main": "dist/index.js",
     "types": "dist/index.d.ts",
     "scripts": {
       "build": "tsc"
     }
   }
   ```
3. **Add `tsconfig.json`** extending root config:
   ```json
   {
     "extends": "../../tsconfig.json",
     "compilerOptions": {
       "outDir": "dist",
       "rootDir": "src"
     }
   }
   ```
4. **Write code in `src/`**, build to `dist/`
5. **Export from `src/index.ts`** for clean imports
6. **Run `npm install`** to link workspace
7. **Apps can now import:** `import { x } from '@cohesive/<name>';`

---

## When Creating New Apps

1. **Create directory:** `/apps/<app-name>/`
2. **Add `package.json`** with dependencies on `@cohesive/*` packages using `workspace:*`
3. **Add `tsconfig.json`** extending root config
4. **Run `npm install`** to link workspace
5. **Generate code:** `npm run generate:* <app-name>`

**Generated `package.json` example:**

```json
{
  "name": "<app-name>",
  "dependencies": {
    "@cohesive/db": "workspace:*",
    "@cohesive/types": "workspace:*",
    "@cohesive/validation": "workspace:*",
    "@cohesive/ui": "workspace:*",
    "@cohesive/mcp": "workspace:*"
  }
}
```

---

## Troubleshooting

### "Cannot find module '@cohesive/db'"

**Cause:** Workspace not linked or package not built

**Solution:**
```bash
npm install              # Link workspaces
npm run build:packages   # Build shared packages
```

### "Type error: Cannot find module '@cohesive/types'"

**Cause:** TypeScript can't find built type definitions

**Solution:**
```bash
cd packages/@cohesive/types
npm run build
```

### "Module not found: Error: Can't resolve '@cohesive/ui'"

**Cause:** Vite dev server not aware of workspace link

**Solution:** Restart Vite dev server after `npm install`

---

## Best Practices

1. **Always build packages before apps:** `npm run build:packages` first
2. **Use workspace dependencies:** `workspace:*` in `package.json`
3. **Export from index.ts:** Clean public API for each package
4. **Keep packages focused:** Single responsibility per package
5. **Version together:** All `@cohesive/*` packages at same version
6. **Test across packages:** Integration tests can import from multiple workspaces

---

## See Also

- [CLAUDE.md](../CLAUDE.md) - Core behavior rules
- [docs/app-development-guide.md](app-development-guide.md) - App development workflows
- [packages/@cohesive/ui/README.md](../packages/@cohesive/ui/README.md) - Design system reference
- [packages/@cohesive/mcp/README.md](../packages/@cohesive/mcp/README.md) - MCP integration guide
