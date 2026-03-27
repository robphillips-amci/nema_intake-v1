# Application Bootstrap Separation Design

> **Date:** 2026-01-29
> **Status:** Approved
> **Context:** Fixing architectural issue where bootstrap and entity generation were mixed

## Problem Statement

The current architecture mixes bootstrap configuration (package.json, vite.config.ts, runtime files) with entity-generated code. This creates several issues:

1. **UI Generator violates code separation** - Generates bootstrap files (package.json, tsconfig.json) into app root alongside entity components
2. **Unclear ownership** - Which files are "generated once" vs "regenerated on every run"?
3. **Test failures** - Tests expect bootstrap generation from entity generators
4. **Brittle regeneration** - Running `generate:ui` might overwrite human modifications to package.json

The fundamental issue: **We conflated "app initialization" with "entity code generation"**

## Solution: Two-Phase Architecture

Separate app lifecycle into two distinct phases:

1. **Init Phase** - One-time bootstrap creation (templates + smart generation)
2. **Generation Phase** - Repeatable entity code generation (never touches bootstrap)

## Directory Structure

```
/templates/
  /app-bootstrap/              # Static templates for init
    index.html
    .env.example
    tsconfig.api.json
    tsconfig.ui.json
    vite.config.ts.template    # Uses {{APP_NAME}} placeholders
    package.json.template      # Uses {{APP_NAME}} placeholders
    /runtime/                  # Stub files, replaced by generator
      .gitkeep

/src/generators/
  /bootstrap/                  # Smart bootstrap generation
    BootstrapGenerator.ts      # Generates runtime/ files
    templates/                 # String templates for runtime code

  /entities/                   # Entity code generators (existing)
    RouteGenerator.ts
    SchemaGenerator.ts
    UIGenerator.ts
    MigrationGenerator.ts
    RepositoryGenerator.ts

/scripts/
  init-app.ts                  # CLI: npm run init-app <app-name>
  generate-routes.ts           # Existing CLI commands (unchanged)
  generate-ui.ts
  ... (other generate scripts)

/apps/{app}/
  # ✅ GENERATED ONCE (init phase)
  package.json                 # From template + smart deps
  vite.config.ts              # From template
  index.html                  # From template
  tsconfig.api.json           # From template
  tsconfig.ui.json            # From template
  .env.example                # From template

  /runtime/                   # From BootstrapGenerator
    start.ts                  # Unified server entry
    server.ts                 # Express app with dynamic route loading
    database.ts               # Connection pool
    migrate.ts                # Dynamic migration runner
    repositories.ts           # Repository registry
    middleware.ts             # Auth, error handling
    hooks.ts                  # Hook registry

  # ♻️ REGENERATED (generation phase)
  /generated/
    /api/
      /routes/               # RouteGenerator output
      /schemas/              # SchemaGenerator output
      /migrations/           # MigrationGenerator output
      /repositories/         # RepositoryGenerator output
      /openapi/              # OpenAPIGenerator output
    /web/
      /components/           # UIGenerator output
      /composables/
      /layouts/
      /router/
      /types/

  # 👤 HUMAN OWNED (never touched by generators)
  /custom/
    /hooks/
    /validators/
    /policies/
```

## Init Command Workflow

### Command
```bash
npm run init-app <app-name>
```

### Behavior

**Phase 1: Pre-flight Checks**
- Check if `apps/{app-name}/` exists
- If exists: Error "App already initialized. Use generate:* commands."
- If not: Proceed

**Phase 2: Copy Static Templates**
- Copy `/templates/app-bootstrap/` → `apps/{app-name}/`
- Replace `{{APP_NAME}}` placeholders:
  - `package.json`: `"name": "{{APP_NAME}}"`
  - `vite.config.ts`: Comments/paths with app name
- Files copied as-is:
  - `index.html`
  - `.env.example`
  - `tsconfig.api.json`
  - `tsconfig.ui.json`

**Phase 3: Generate Smart Bootstrap**
- Read manifests from `manifests/{app-name}/*.json`
- Instantiate `BootstrapGenerator(manifests)`
- Generate `runtime/` files:
  - **start.ts** - Unified server with Vite middleware (dev) or static serving (prod)
  - **server.ts** - Express app with dynamic route registration
  - **database.ts** - PostgreSQL connection pool with schema
  - **migrate.ts** - Dynamic migration runner (imports from `generated/api/migrations/`)
  - **repositories.ts** - Repository registry (imports from `generated/api/repositories/`)
  - **middleware.ts** - Auth, error handling, request context
  - **hooks.ts** - Hook registry (imports from `custom/hooks/`)

**Phase 4: Install Dependencies**
- Run `npm install` in `apps/{app-name}/`
- Output success message:
  ```
  ✅ App initialized: apps/emergency-mgmt

  Next steps:
    1. cd apps/emergency-mgmt
    2. npm run generate:routes emergency-mgmt
    3. npm run generate:ui emergency-mgmt
    4. npm run migrate
    5. npm run dev
  ```

**Idempotence:** Cannot init over existing app. Must delete first.

## Entity Generator Changes

### Current Behavior (Wrong)
```typescript
// UIGenerator.generateFiles()
return [
  ...componentFiles,
  { filename: '../package.json', content: ... },      // ❌ Touches bootstrap
  { filename: '../vite.config.ts', content: ... },    // ❌ Touches bootstrap
  { filename: '../tsconfig.json', content: ... },     // ❌ Touches bootstrap
];
```

### New Behavior (Correct)
```typescript
// UIGenerator.generateFiles()
return [
  // Only files in generated/web/
  ...componentFiles,      // web/components/**
  ...composableFiles,     // web/composables/**
  ...layoutFiles,         // web/layouts/**
  ...routerFiles,         // web/router/**
  ...typeFiles,           // web/types/**
];
// NO bootstrap files - those come from init-app
```

### All Entity Generators Must
1. **Only write to `generated/` folder** - Never touch app root or `runtime/`
2. **Be repeatable** - Overwrite generated files on every run
3. **Never merge** - Full regeneration, no partial updates
4. **Require app-name parameter** - `npm run generate:routes <app-name>`

## BootstrapGenerator Design

### Purpose
Generate smart runtime files that adapt to manifests but remain stable across entity regeneration.

### Key Files Generated

**1. runtime/server.ts - Dynamic Route Registration**
```typescript
// Dynamically loads all route files
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const routesDir = join(__dirname, '../generated/api/routes');

export function createApp() {
  const app = express();

  // ... middleware setup ...

  // Dynamic route registration
  const routeFiles = readdirSync(routesDir)
    .filter(f => f.endsWith('.js'));

  for (const file of routeFiles) {
    const route = await import(join(routesDir, file));
    app.use('/api', route.default);
  }

  return app;
}
```

**Why dynamic?** Runtime file doesn't change when entities change. Adding a new entity just adds a new file to `generated/api/routes/`, which gets picked up automatically.

**2. runtime/migrate.ts - Dynamic Migration Runner**
```typescript
// Dynamically loads all migration files
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(__dirname, '../generated/api/migrations');

export async function runMigrations() {
  const pool = createPool();
  const schema = process.env.DB_SCHEMA || 'public';

  const migrationFiles = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort(); // Alphabetical order

  for (const file of migrationFiles) {
    const sql = await readFile(join(migrationsDir, file), 'utf-8');
    await runMigration(pool, schema, {
      id: file.replace('.sql', ''),
      sql
    });
  }
}
```

**3. runtime/start.ts - Unified Server**
```typescript
// Serves both API and Frontend
import { createApp } from './server.js';

async function startUnifiedServer() {
  const isDev = process.env.NODE_ENV !== 'production';
  const port = parseInt(process.env.PORT || '3000');

  const app = createApp();

  if (isDev) {
    // Development: Use Vite middleware
    const { createServer } = await import('vite');
    const vite = await createServer({
      root: join(__dirname, '..'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: Serve static files
    const distPath = join(__dirname, '../dist/web');
    app.use(express.static(distPath));

    // SPA fallback
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api')) {
        res.sendFile(join(distPath, 'index.html'));
      }
    });
  }

  app.listen(port, () => {
    console.log(`✅ Server: http://localhost:${port}`);
  });
}
```

### Template Strategy

BootstrapGenerator uses string templates with placeholders:
```typescript
class BootstrapGenerator {
  private generateServerFile(): string {
    return `// ✅ GENERATED ONCE - You own this file
import express from 'express';
import cors from 'cors';
import { readdirSync } from 'fs';
// ... rest of template ...
`;
  }
}
```

Templates live in `src/generators/bootstrap/templates/` as separate files if they become large.

## Package.json Smart Generation

The init command generates a smart `package.json` by:

1. **Start with template** (`templates/app-bootstrap/package.json.template`)
2. **Add capability-specific dependencies** based on manifests:
   - If any entity has `lifecycle` capability → Add state machine deps
   - If any entity has `sla` capability → Add scheduling deps
   - If any entity has file fields → Add file upload deps
3. **Replace placeholders** (`{{APP_NAME}}`)

This ensures package.json has exactly what the app needs, no more, no less.

## Test Impact

### Tests that need to change:

**1. UIGenerator tests (3 failures)**
```typescript
// REMOVE these tests:
it('should generate package.json with Vue dependencies')
it('should generate package.json with correct scripts')
it('should generate tsconfig.json with strict mode')

// REASON: Bootstrap files no longer generated by UIGenerator
```

**2. Integration test (1 failure)**
```typescript
// UPDATE this test:
it('should generate migrate.ts with raw SQL imports', () => {
  // OLD: Expect in generated/api/migrations/migrate.ts
  // NEW: Expect in runtime/migrate.ts (from BootstrapGenerator)
});
```

**3. New tests needed:**
```typescript
describe('BootstrapGenerator', () => {
  it('should generate runtime files for manifests');
  it('should generate dynamic route registration');
  it('should generate dynamic migration runner');
  it('should generate repository registry');
});

describe('init-app CLI', () => {
  it('should fail if app already exists');
  it('should copy templates with placeholder replacement');
  it('should generate runtime files');
  it('should install dependencies');
});
```

## Migration Path for Existing Apps

**Problem:** `emergency-mgmt` already exists with mixed structure.

**Solution: Destructive Migration (Recommended)**

```bash
# 1. Backup custom code (if any)
cp -r apps/emergency-mgmt/custom /tmp/emergency-mgmt-custom-backup

# 2. Delete existing app
rm -rf apps/emergency-mgmt

# 3. Re-init with new structure
npm run init-app emergency-mgmt

# 4. Regenerate all entity code
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt
npm run generate:repositories emergency-mgmt
npm run generate:openapi emergency-mgmt
npm run generate:ui emergency-mgmt

# 5. Restore custom code (if any)
cp -r /tmp/emergency-mgmt-custom-backup/* apps/emergency-mgmt/custom/

# 6. Run migrations and start
cd apps/emergency-mgmt
npm run migrate
npm run dev
```

**Why destructive?**
- Clean separation, no conflicts
- App has no production data yet
- Custom code is minimal (just hooks)
- Simpler than in-place migration

**For future apps:** Just run `init-app` first, no migration needed.

## Implementation Checklist

### Phase 1: Setup Templates
- [ ] Create `templates/app-bootstrap/` directory
- [ ] Copy current bootstrap files from `emergency-mgmt` as templates
- [ ] Add `{{APP_NAME}}` placeholders to package.json, vite.config.ts
- [ ] Commit templates

### Phase 2: BootstrapGenerator
- [ ] Create `src/generators/bootstrap/BootstrapGenerator.ts`
- [ ] Implement `generateRuntimeFiles()` method
- [ ] Generate `start.ts` with unified server
- [ ] Generate `server.ts` with dynamic route loading
- [ ] Generate `migrate.ts` with dynamic migration runner
- [ ] Generate `database.ts`, `repositories.ts`, `middleware.ts`, `hooks.ts`
- [ ] Write tests for BootstrapGenerator
- [ ] Commit generator

### Phase 3: Init CLI
- [ ] Create `scripts/init-app.ts`
- [ ] Implement pre-flight checks (app exists?)
- [ ] Implement template copying with placeholder replacement
- [ ] Integrate BootstrapGenerator
- [ ] Add `npm install` execution
- [ ] Add success message with next steps
- [ ] Update root package.json with `init-app` script
- [ ] Write integration test for init-app
- [ ] Commit init command

### Phase 4: Fix Entity Generators
- [ ] Remove package.json generation from UIGenerator
- [ ] Remove vite.config.ts generation from UIGenerator
- [ ] Remove tsconfig.json generation from UIGenerator
- [ ] Remove migrate.ts generation from MigrationGenerator (moved to BootstrapGenerator)
- [ ] Update UIGenerator tests (remove 3 failing tests)
- [ ] Update integration test for migrate.ts location
- [ ] Verify all generators only write to `generated/` folder
- [ ] Commit generator fixes

### Phase 5: Migrate Emergency-Mgmt
- [ ] Backup `apps/emergency-mgmt/custom/`
- [ ] Delete `apps/emergency-mgmt/`
- [ ] Run `npm run init-app emergency-mgmt`
- [ ] Run all `generate:*` commands
- [ ] Restore custom code
- [ ] Test: `npm run migrate`
- [ ] Test: `npm run dev`
- [ ] Verify app works end-to-end
- [ ] Commit migrated app

### Phase 6: Documentation
- [ ] Update CLAUDE.md with init-app workflow
- [ ] Update README.md with new bootstrap process
- [ ] Update generator CLI documentation
- [ ] Add migration guide for future apps
- [ ] Commit documentation

### Phase 7: Verification
- [ ] Run full test suite: `npm test`
- [ ] Verify 0 failures (currently 13 failures)
- [ ] Test creating new app from scratch
- [ ] Test regenerating entity code
- [ ] Verify bootstrap files never change on regeneration
- [ ] Commit verification results

## Success Criteria

1. **Clear separation** - Bootstrap and entity generation are distinct phases
2. **Test suite passes** - All 468 tests pass (currently 455 passing, 13 failing)
3. **Repeatable generation** - Running `generate:ui` multiple times is safe
4. **Ownership clarity** - Developers know which files they can modify
5. **Working app** - `emergency-mgmt` runs successfully after migration

## Architecture Benefits

1. **Code separation enforced** - Generators physically cannot write to app root
2. **Stable runtime** - Runtime files don't churn when entities change
3. **Clear ownership** - `runtime/` = "yours to modify", `generated/` = "don't touch"
4. **Simple migration** - New apps just run `init-app` once
5. **Testability** - Bootstrap and entity generation tested separately

## Open Questions

None - design validated through Q&A with user.

## References

- `/docs/plans/2026-01-27-openapi-governance-patterns-design.md` - Sidecar pattern inspiration
- `/CLAUDE.md` - Code separation rules (#6)
- Current failing tests - Test output showing 13 failures to fix
