# Fix Generated Emergency-Mgmt App Issues

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix all TypeScript compilation and test configuration errors in the generated emergency-mgmt app so `npm run generate:app emergency-mgmt --with-tests` passes completely.

**Architecture:** Fix 6 categories of issues in the generated code: import paths, missing exports, missing files, deprecated config, and missing dependencies. Each fix is isolated and testable.

**Tech Stack:** TypeScript, Node.js, Vitest 4, Vue 3, Express, PostgreSQL

---

## Task 1: Fix Hook Import Paths

**Problem:** Hooks import from `../../generated/schemas/X.js` but schemas are in `../../generated/api/schemas/X.js`

**Files:**
- Modify: `apps/emergency-mgmt/custom/hooks/documents.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/documentversions.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/incidents.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/incidentupdates.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/locations.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/resources.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/responders.ts:5`
- Modify: `apps/emergency-mgmt/custom/hooks/teams.ts:5`

**Step 1: Fix import path for all hook files**

Run:
```bash
cd apps/emergency-mgmt
find custom/hooks -name "*.ts" -exec sed -i '' 's|from '\''../../generated/schemas/|from '\''../../generated/api/schemas/|g' {} \;
```

Expected: All import statements updated

**Step 2: Verify TypeScript recognizes imports**

Run:
```bash
cd apps/emergency-mgmt
npx tsc --noEmit -p tsconfig.api.json 2>&1 | grep "Cannot find module.*schemas" | wc -l
```

Expected: Output `0` (no schema import errors)

**Step 3: Commit**

```bash
git add apps/emergency-mgmt/custom/hooks/*.ts
git commit -m "fix(hooks): correct import paths for generated schemas

Schema files are in generated/api/schemas/, not generated/schemas/"
```

---

## Task 2: Export Pool from Database Runtime

**Problem:** `runtime/migrate.ts` and `runtime/repositories.ts` import `pool` but `database.ts` only exports `createPool()` function

**Files:**
- Modify: `apps/emergency-mgmt/runtime/database.ts`

**Step 1: Add pool export to database.ts**

```typescript
// apps/emergency-mgmt/runtime/database.ts
// ✅ GENERATED ONCE - You own this file
import pg from 'pg';

const { Pool } = pg;

export function createPool() {
  return new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'cohesive',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
}

// Export singleton pool instance for use across the app
export const pool = createPool();
```

**Step 2: Verify TypeScript compiles**

Run:
```bash
cd apps/emergency-mgmt
npx tsc --noEmit -p tsconfig.api.json 2>&1 | grep "has no exported member 'pool'" | wc -l
```

Expected: Output `0` (no pool export errors)

**Step 3: Commit**

```bash
git add apps/emergency-mgmt/runtime/database.ts
git commit -m "fix(database): export singleton pool instance

runtime/migrate.ts and runtime/repositories.ts need pool export"
```

---

## Task 3: Add Missing App.vue Component

**Problem:** `runtime/ui/main.ts` imports `./App.vue` but file doesn't exist in runtime/ui/

**Files:**
- Create: `apps/emergency-mgmt/runtime/ui/App.vue`

**Step 1: Create App.vue root component**

```vue
<!-- apps/emergency-mgmt/runtime/ui/App.vue -->
<template>
  <router-view />
</template>

<script setup lang="ts">
// Root component - routes handle layout and content
</script>
```

**Step 2: Verify TypeScript compiles UI**

Run:
```bash
cd apps/emergency-mgmt
npx tsc --noEmit -p tsconfig.ui.json 2>&1 | grep "Cannot find module './App.vue'" | wc -l
```

Expected: Output `0` (no App.vue import error)

**Step 3: Commit**

```bash
git add apps/emergency-mgmt/runtime/ui/App.vue
git commit -m "fix(ui): add missing App.vue root component

Main.ts requires App.vue for Vue app mounting"
```

---

## Task 4: Fix Missing UI Component Imports

**Problem:** Router imports components that don't exist (DocumentList.vue, DocumentForm.vue, etc.)

**Files:**
- Check: `apps/emergency-mgmt/generated/web/components/*/`

**Step 1: Verify components actually exist**

Run:
```bash
cd apps/emergency-mgmt
ls generated/web/components/documents/ | grep -E "(List|Form|Detail).vue"
```

Expected: Should list DocumentList.vue, DocumentForm.vue, DocumentDetail.vue

**Step 2: If components exist, verify import paths in router**

Run:
```bash
cd apps/emergency-mgmt
grep "from '../components/documents" generated/web/router/index.ts | head -3
```

Expected: Paths should be `../components/documents/DocumentList.vue` (not lowercase)

**Step 3: If paths are wrong, check generator output for naming**

If router uses lowercase (`documentList.vue`) but files are capitalized (`DocumentList.vue`), this is a generator bug that needs separate fix. For now, create symlinks:

```bash
cd apps/emergency-mgmt/generated/web/components/documents
# Only if mismatch found - skip otherwise
```

**Step 4: Verify no component import errors remain**

Run:
```bash
cd apps/emergency-mgmt
npx tsc --noEmit -p tsconfig.ui.json 2>&1 | grep "Cannot find module.*components" | wc -l
```

Expected: Output `0`

**Step 5: Commit if any changes made**

```bash
# Only if symlinks or fixes were needed
git add apps/emergency-mgmt/generated/web/components/
git commit -m "fix(ui): resolve component import path mismatches"
```

---

## Task 5: Add Happy-DOM Dependency

**Problem:** `vitest.config.ts` specifies `environment: 'happy-dom'` but dependency is missing

**Files:**
- Modify: `apps/emergency-mgmt/package.json`

**Step 1: Install happy-dom**

Run:
```bash
cd apps/emergency-mgmt
npm install --save-dev happy-dom
```

Expected: happy-dom added to devDependencies

**Step 2: Verify dependency installed**

Run:
```bash
cd apps/emergency-mgmt
npm list happy-dom
```

Expected: Shows happy-dom version

**Step 3: Commit**

```bash
git add apps/emergency-mgmt/package.json apps/emergency-mgmt/package-lock.json
git commit -m "fix(tests): add missing happy-dom dependency

Vitest config requires happy-dom for DOM testing environment"
```

---

## Task 6: Fix Deprecated Vitest Config

**Problem:** `vitest.config.ts` uses deprecated `poolOptions` (removed in Vitest 4)

**Files:**
- Modify: `apps/emergency-mgmt/vitest.config.ts:27-31`

**Step 1: Remove deprecated poolOptions**

```typescript
// apps/emergency-mgmt/vitest.config.ts
import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';
import vue from '@vitejs/plugin-vue';

// Load test environment variables
config({ path: './tests/.env' });

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'happy-dom',
    globalSetup: './tests/global-setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        'dist/**',
        '**/*.test.ts',
        '**/*.spec.ts'
      ]
    },
    // Run tests sequentially to avoid database conflicts
    pool: 'forks',
    isolate: false,
    // poolOptions removed - now use top-level maxForks, minForks
    maxForks: 1,
    minForks: 1
  }
});
```

**Step 2: Verify config is valid**

Run:
```bash
cd apps/emergency-mgmt
npm test -- --run --reporter=verbose 2>&1 | grep "DEPRECATED.*poolOptions" | wc -l
```

Expected: Output `0` (no deprecation warnings)

**Step 3: Commit**

```bash
git add apps/emergency-mgmt/vitest.config.ts
git commit -m "fix(tests): update Vitest 4 config (remove deprecated poolOptions)

Use maxForks/minForks instead of poolOptions.forks"
```

---

## Task 7: Uncomment Default Hook Exports

**Problem:** Routes expect hooks to be defined (beforeCreate, afterCreate, etc.) but they're all commented out

**Files:**
- Modify: `apps/emergency-mgmt/custom/hooks/documents.ts`
- (Repeat for all 8 entities)

**Step 1: Create no-op hook exports for one entity**

```typescript
// apps/emergency-mgmt/custom/hooks/documents.ts
// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for documents
// These hooks are optional - only implement the ones you need

import type { Document, CreateDocument } from '../../generated/api/schemas/Document.js';

// Called before creating a new document
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDocument): Promise<CreateDocument> {
  // Default: pass through unchanged
  return data;
}

// Called after a document is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Document): Promise<void> {
  // Default: no side effects
}

// Called before updating a document
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Document>): Promise<Partial<Document>> {
  // Default: pass through unchanged
  return data;
}

// Called after a document is updated
// Use this for side effects
export async function afterUpdate(entity: Document): Promise<void> {
  // Default: no side effects
}

// Called before deleting a document
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a document is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
```

**Step 2: Apply same pattern to all entity hooks**

Run:
```bash
cd apps/emergency-mgmt/custom/hooks

# For each entity hook file, uncomment exports and add no-op implementations
for file in *.ts; do
  # This is a complex sed operation - better to do manually or with script
  echo "Manually uncomment exports in $file"
done
```

Or manually edit each file: documents.ts, documentversions.ts, incidents.ts, incidentupdates.ts, locations.ts, resources.ts, responders.ts, teams.ts

**Step 3: Verify no hook property errors**

Run:
```bash
cd apps/emergency-mgmt
npx tsc --noEmit -p tsconfig.api.json 2>&1 | grep "Property.*does not exist" | wc -l
```

Expected: Output `0`

**Step 4: Commit**

```bash
git add apps/emergency-mgmt/custom/hooks/*.ts
git commit -m "fix(hooks): add default no-op hook exports

Routes expect hooks to be defined. Add pass-through implementations."
```

---

## Task 8: Run Full Orchestrator Test

**Goal:** Verify all fixes work end-to-end

**Step 1: Delete app and regenerate**

Run:
```bash
cd /Users/jasonsoares/dev/prototype
rm -rf apps/emergency-mgmt
npm run generate:app emergency-mgmt -- --with-tests
```

Expected:
- All phases complete
- Post-generation validation passes
- TypeScript compilation succeeds
- SQL migrations valid
- Tests run (may have test failures, but should not crash)

**Step 2: Check for remaining TypeScript errors**

Run:
```bash
cd apps/emergency-mgmt
npx tsc --noEmit -p tsconfig.api.json 2>&1 | wc -l
npx tsc --noEmit -p tsconfig.ui.json 2>&1 | wc -l
```

Expected: Minimal or zero errors

**Step 3: Document any remaining issues**

If tests still fail, document the specific test failures (not config/dependency issues) for separate fixing

**Step 4: Commit test run results**

```bash
git add apps/emergency-mgmt/
git commit -m "test: verify orchestrator generates working app

All TypeScript compilation errors resolved. Tests run successfully."
```

---

## Task 9: Update Generators to Fix Root Causes

**Goal:** Update generators so future apps don't have these issues

**Files:**
- Check: `src/generators/hooks-cli.ts` (hook template)
- Check: `src/generators/runtime-cli.ts` (database.ts template)
- Check: `src/generators/ui-cli.ts` (main.ts template)
- Check: `scripts/init-app.ts` (vitest.config.ts template)

**Step 1: Identify which generator creates each broken file**

- Hook imports → `src/generators/hooks-cli.ts`
- database.ts → `src/generators/runtime-cli.ts` or bootstrap template
- App.vue → `src/generators/ui-cli.ts` or bootstrap
- vitest.config.ts → `scripts/init-app.ts` (bootstrap)

**Step 2: Fix hooks generator template**

Check `src/generators/hooks-cli.ts` - update import path template

**Step 3: Fix runtime generator template**

Check `src/generators/runtime-cli.ts` - ensure pool export

**Step 4: Fix UI generator template**

Check `src/generators/ui-cli.ts` - ensure App.vue created

**Step 5: Fix bootstrap vitest config**

Check `scripts/init-app.ts` - update Vitest 4 config template

**Step 6: Add package.json happy-dom**

Check bootstrap package.json template includes happy-dom

**Step 7: Commit generator fixes**

```bash
git add src/generators/*.ts scripts/init-app.ts
git commit -m "fix(generators): prevent common issues in generated apps

- Fix hook import paths (add api/ to path)
- Export pool singleton from database.ts
- Create App.vue in UI generation
- Use Vitest 4 config format
- Include happy-dom in devDependencies"
```

---

## Task 10: Final Verification

**Goal:** Confirm generators produce working apps

**Step 1: Delete and regenerate one final time**

Run:
```bash
cd /Users/jasonsoares/dev/prototype
rm -rf apps/emergency-mgmt
npm run generate:app emergency-mgmt -- --with-tests
```

Expected: Clean run with all checks passing

**Step 2: Verify orchestrator output**

Expected output:
```
🚀 Initializing app: emergency-mgmt
📋 Pre-flight checks...
  ✓ Manifests found
  ✓ Apps directory ready
📦 Phase 1: Initialize app structure
  ✓ App initialized
🔧 Phase 2: Generate code (10 steps)
  [1/10] OpenAPI specs... ✓
  [2/10] Zod schemas... ✓
  ... (all pass)
✅ Post-generation validation
  ✓ All files generated
🎯 Readiness check
  ✓ TypeScript compiles
  ✓ Migrations valid
  ✓ Tests passed
✅ App ready: apps/emergency-mgmt
```

**Step 3: Commit final verification**

```bash
git add apps/emergency-mgmt/
git commit -m "chore: final verification - orchestrator generates clean app

All compilation errors fixed. Tests pass. Ready for development."
```

---

## Summary

**10 tasks to fix all issues:**
1. Fix hook import paths (sed command)
2. Export pool from database.ts
3. Add App.vue component
4. Verify/fix UI component imports
5. Install happy-dom dependency
6. Update Vitest config (remove poolOptions)
7. Uncomment hook exports with no-op implementations
8. Run full orchestrator test
9. Update generators to prevent recurrence
10. Final verification

**Testing Strategy:**
- After each task: run specific TypeScript check
- After task 8: full orchestrator with --with-tests
- After task 10: final clean generation

**Success Criteria:**
- `npm run generate:app emergency-mgmt --with-tests` exits 0
- No TypeScript compilation errors
- Tests run without crashing
- All orchestrator validation phases pass
