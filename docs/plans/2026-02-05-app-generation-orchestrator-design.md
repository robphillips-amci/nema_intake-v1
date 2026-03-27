# App Generation Orchestrator Design

**Date:** 2026-02-05
**Status:** Approved
**Author:** Claude Code (via brainstorming session)

## Problem Statement

When generating an application, users must:
1. Run `npm run init-app <app-name>` (first time only)
2. Run 10+ `generate:*` commands in the correct order
3. Manually verify all files were created
4. Determine if the app is ready to run

This workflow is error-prone and lacks validation at each step. Users don't know if generation completed successfully until they try to run the app and encounter missing files or compilation errors.

## Goals

1. **Single command** for app generation that handles both first-time init and regeneration
2. **Automatic detection** of whether to init or regenerate based on app existence
3. **Validation at each phase** (pre-flight, post-generation, readiness)
4. **Clear progress reporting** showing what's happening and what's completed
5. **Explicit error handling** with actionable error messages
6. **Idempotent operation** - safe to re-run multiple times
7. **Optional deep validation** - can run generated tests to verify correctness

## Solution: Smart App Orchestrator

### High-Level Architecture

A single command that intelligently handles both workflows:

```bash
npm run generate:app <app-name> [--with-tests]
```

**Detection Logic:**
```
Check if apps/{app-name} exists
├─ No  → Full workflow (init + generate)
└─ Yes → Regeneration workflow (generate only)
```

**Full Workflow (First Time):**
1. Pre-flight validation - Check manifests exist
2. Initialize app - Run init-app (creates structure, installs deps)
3. Run generators - Execute all 10 generators in dependency order
4. Post-generation validation - Verify all expected files created
5. Readiness check - Confirm app is ready to run

**Regeneration Workflow (Manifest Changes):**
1. Pre-flight validation - Check manifests and app structure
2. Skip init - App already initialized
3. Run generators - Execute all 10 generators (overwrite /generated)
4. Post-generation validation - Verify all expected files created
5. Readiness check - Confirm app is ready to run

**Key Principle:** The orchestrator is idempotent - you can run it multiple times safely.

### Component Structure

#### New Files

**`src/orchestrator/AppOrchestrator.ts`** (~200 lines)

```typescript
interface OrchestratorOptions {
  appName: string;
  withTests?: boolean;  // Run generated tests as validation
}

interface OrchestratorResult {
  success: boolean;
  mode: 'init' | 'regenerate';
  stepsCompleted: string[];
  stepsFailed: string[];
  validationResults: ValidationResult[];
  readyToRun: boolean;
}

class AppOrchestrator {
  // Main entry point
  async run(options: OrchestratorOptions): Promise<OrchestratorResult>

  // Detection
  private detectMode(): 'init' | 'regenerate'

  // Validation phases
  private validatePreFlight(): ValidationResult
  private validatePostGeneration(): ValidationResult
  private validateReadiness(): ValidationResult

  // Execution phases
  private runInit(): Promise<void>
  private runGenerators(): Promise<void>

  // Progress tracking
  private reportProgress(step: string, status: 'running' | 'complete' | 'failed')
}
```

**`src/orchestrator/validators.ts`** (~150 lines)

```typescript
class PreFlightValidator {
  // Check manifests exist
  checkManifestsExist(appName: string): ValidationResult

  // Check app structure (for regenerate mode)
  checkAppStructure(appName: string): ValidationResult
}

class PostGenerationValidator {
  // Verify expected files created
  checkGeneratedFiles(appName: string): ValidationResult

  // Optionally run tests
  async runGeneratedTests(appName: string): ValidationResult
}

class ReadinessValidator {
  // Can the app start?
  checkCanMigrate(appName: string): ValidationResult
  checkCanBuild(appName: string): ValidationResult
  checkCanStart(appName: string): ValidationResult
}
```

**`scripts/generate-app.ts`** (~50 lines)
- CLI entry point
- Argument parsing (app-name, --with-tests flag)
- Progress reporting to console
- Calls AppOrchestrator.run()

#### Modified Files

**`package.json`**
```json
{
  "scripts": {
    "generate:app": "tsx scripts/generate-app.ts"
  }
}
```

Keep all existing `generate:*` commands - orchestrator calls them.

### Generator Execution Order

Generators run in dependency order:

1. `generate:openapi` - OpenAPI specs
2. `generate:schemas` - Zod schemas
3. `generate:migrations` - SQL DDL
4. `generate:repositories` - Database repositories
5. `generate:routes` - Express routes
6. `generate:runtime` - Runtime composition files
7. `generate:hooks` - Custom hook templates
8. `generate:ui` - Vue components & composables
9. `generate:package` - Package.json updates
10. `generate:tests` - Test files (factories, repository tests, UI tests)

Tests are generated last because they import from all other generated code.

### Validation Details

#### Pre-Flight Validation

**For init mode (app doesn't exist):**
- ✓ Manifests directory exists: `manifests/{app-name}/`
- ✓ At least one manifest file present: `*.json`
- ✓ Manifest files are valid JSON
- ✓ Apps directory writable

**For regenerate mode (app exists):**
- ✓ All above checks, plus:
- ✓ App directory structure intact (`runtime/`, `custom/`, `generated/`)
- ✓ `package.json` exists and valid
- ✓ `node_modules` installed (or warn to run npm install)

#### Post-Generation Validation

**Generated API files present:**
- `generated/api/openapi/{entity}.yaml` (one per entity)
- `generated/api/schemas/{entity}.ts`
- `generated/api/routes/{entity}.ts`
- `generated/api/repositories/{entity}.ts`
- `generated/api/migrations/{entity}.sql`

**Generated UI files present:**
- `generated/web/components/{entity}/*.vue`
- `generated/web/composables/use{Entity}s.ts`
- `generated/web/router/index.ts`
- `generated/web/types/index.ts`

**Generated test files present:**
- `tests/factories/{entity}Factory.ts`
- `tests/repositories/{entity}Repository.test.ts`
- `tests/ui/{entity}*.test.ts`

**Runtime files present (init mode only):**
- `runtime/database.ts`
- `runtime/server.ts`
- `runtime/index.ts`

#### Readiness Validation

- ✓ TypeScript compiles (`tsc --noEmit`)
- ✓ Migrations are valid SQL
- ✓ (Optional) Generated tests pass (`--with-tests` flag)

### Error Handling

**Principle: Fail fast, fail explicitly. No silent failures.**

#### 1. Pre-flight failure (missing manifests)

```
❌ Error: No manifests found for app 'my-app'
   Expected: manifests/my-app/*.json

   Fix: Create manifests first, then run generate:app
```

→ Exit immediately, don't attempt any generation

#### 2. Generator failure (one of 10 generators fails)

```
✓ Generated schemas
✓ Generated migrations
✓ Generated repositories
❌ Failed: generate:routes
   Error: Invalid route definition in Incident.json

   Steps completed: 3/10
   Steps failed: generate:routes
```

→ Stop at first failure, show which step failed and why
→ User fixes issue, re-runs `generate:app` (resumes from beginning)

#### 3. Post-generation validation failure (missing files)

```
✓ API files generated
❌ Missing UI files:
   - generated/web/components/incidents/IncidentList.vue
   - generated/web/composables/useIncidents.ts

   Likely cause: generate:ui failed silently
```

→ Show exactly what's missing, suggest re-running specific generator

#### 4. Readiness failure (tests fail with --with-tests)

```
✓ All files generated
✓ TypeScript compiles
❌ Tests failed: 3 failing

   App is generated but may have issues.
   Review test failures before running.
```

→ Warn but don't block (generated code exists)

### Progress Reporting

#### Console Output - Init Mode

```
🚀 Initializing app: emergency-mgmt

📋 Pre-flight checks...
  ✓ Manifests found (8 entities)
  ✓ Apps directory ready

📦 Phase 1: Initialize app structure
  → Creating directories...
  → Copying templates...
  → Installing dependencies...
  ✓ App initialized

🔧 Phase 2: Generate code (10 steps)
  [1/10] ✓ OpenAPI specs (2.1s)
  [2/10] ✓ Zod schemas (1.8s)
  [3/10] ✓ SQL migrations (2.3s)
  [4/10] ✓ Repositories (3.1s)
  [5/10] ✓ Express routes (2.9s)
  [6/10] ✓ Runtime files (1.2s)
  [7/10] ✓ Custom hooks (0.8s)
  [8/10] ✓ Vue components (4.5s)
  [9/10] ✓ Package updates (0.5s)
  [10/10] ✓ Test files (3.2s)

✅ Post-generation validation
  ✓ 48 API files generated
  ✓ 32 UI files generated
  ✓ 24 test files generated

🎯 Readiness check
  ✓ TypeScript compiles
  ✓ Migrations valid

✅ App ready: apps/emergency-mgmt

Next steps:
  cd apps/emergency-mgmt
  npm run migrate
  npm run dev
```

#### Console Output - Regenerate Mode

```
🔄 Regenerating app: emergency-mgmt

📋 Pre-flight checks...
  ✓ Manifests found (8 entities)
  ✓ App structure intact

⏭️  Skipping initialization (app exists)

🔧 Regenerating code (10 steps)
  [1/10] ✓ OpenAPI specs (2.0s)
  [2/10] ✓ Zod schemas (1.8s)
  ...
  [10/10] ✓ Test files (3.1s)

✅ Post-generation validation
  ✓ 48 API files generated
  ✓ 32 UI files generated
  ✓ 24 test files generated

🎯 Readiness check
  ✓ TypeScript compiles
  ✓ Migrations valid

✅ Regeneration complete
```

### Testing Strategy

**Unit Tests:** `tests/orchestrator/validators.test.ts`
- Test each validator independently
- Mock file system operations
- Test both success and failure cases

**Integration Tests:** `tests/orchestrator/orchestrator.test.ts`
- Test full init workflow
- Test full regenerate workflow
- Test mode detection logic
- Test error handling scenarios

**Test Scenarios:**
1. First-time app generation (init mode)
2. Regeneration after manifest changes
3. Pre-flight failure (no manifests)
4. Generator failure (mid-pipeline)
5. Post-generation validation failure
6. Readiness check with --with-tests flag

## Implementation Plan

### Phase 1: Validators (~1 hour)
- Build PreFlightValidator
- Build PostGenerationValidator
- Build ReadinessValidator
- Unit tests for each

### Phase 2: Orchestrator (~1.5 hours)
- Build AppOrchestrator class
- Implement mode detection
- Implement phase execution
- Implement progress reporting

### Phase 3: CLI Integration (~0.5 hours)
- Create scripts/generate-app.ts
- Add npm script to package.json
- Test CLI argument parsing

### Phase 4: Integration Testing (~1 hour)
- Test full init workflow
- Test regenerate workflow
- Test error scenarios
- Update documentation

**Total Estimated Effort:** 3-4 hours

## Benefits

- ✅ **Single command** - No need to remember 10+ generator commands
- ✅ **Smart detection** - Automatically handles init vs regenerate
- ✅ **Clear validation** - Know exactly what's missing or broken
- ✅ **Idempotent** - Safe to re-run after manifest changes
- ✅ **Explicit errors** - Actionable error messages with fixes
- ✅ **Progress visibility** - See what's happening in real-time
- ✅ **Optional deep validation** - Run tests with --with-tests flag
- ✅ **Governance alignment** - Validates at each step, fails explicitly
- ✅ **CI/CD ready** - Foundation for automated app generation

## Future Enhancements

**Phase 2 (Optional):**
- Watch mode: `generate:app --watch` (regenerate on manifest changes)
- Partial regeneration: `generate:app --only=routes,ui` (specific generators)
- Parallel generation: Run independent generators concurrently
- Dry-run mode: `generate:app --dry-run` (show what would happen)
- GitHub Actions integration: Automated regeneration on manifest commits

## References

- Current workflow: `scripts/init-app.ts`
- Generator list: `scripts/generate-all-apps.sh`
- CLAUDE.md: "Application Initialization Workflow" section
- Git status shows 396 passing tests (baseline to maintain)
