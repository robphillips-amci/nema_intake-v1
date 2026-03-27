# App Generation Orchestrator Usage

## Overview

The app generation orchestrator (`npm run generate:app`) is a smart command that handles both first-time app initialization and regeneration after manifest changes.

## Basic Usage

```bash
npm run generate:app <app-name>
```

## Options

- `--with-tests` - Run generated tests as part of readiness validation

## What It Does

### First-Time Generation (Init Mode)

When the app doesn't exist, the orchestrator:

1. **Pre-flight validation**
   - Checks manifests exist at `manifests/<app-name>/*.json`
   - Validates manifest JSON syntax

2. **Initialize app structure**
   - Creates directory structure (`runtime/`, `custom/`, `generated/`)
   - Copies static templates (package.json, tsconfig, etc.)
   - Installs dependencies

3. **Generate code (10 steps)**
   - OpenAPI specs → `generated/api/openapi/*.yaml`
   - Zod schemas → `generated/api/schemas/*.ts`
   - SQL migrations → `generated/api/migrations/*.sql`
   - Repositories → `generated/api/repositories/*.ts`
   - Express routes → `generated/api/routes/*.ts`
   - Runtime files → `runtime/*.ts`
   - Custom hooks → `custom/hooks/`
   - Vue components → `generated/web/components/`
   - Package updates → `package.json`
   - Test files → `tests/`

4. **Post-generation validation**
   - Verifies all expected files were created
   - Checks for missing API or UI files

5. **Readiness check**
   - Validates TypeScript compiles (`tsc --noEmit`)
   - Validates SQL migration syntax
   - (Optional) Runs generated tests

### Regeneration (Update Mode)

When the app already exists, the orchestrator:

1. **Pre-flight validation**
   - Checks manifests exist
   - Validates app structure is intact
   - Warns if node_modules missing

2. **Skip initialization** (app already set up)

3. **Generate code** (overwrites `generated/` directory)

4. **Post-generation validation** (same as init)

5. **Readiness check** (same as init)

## Examples

### Create new app

```bash
npm run generate:app emergency-mgmt
cd apps/emergency-mgmt
npm run migrate
npm run dev
```

### Regenerate after adding new entity

Edit manifests, then:

```bash
npm run generate:app emergency-mgmt
```

### Regenerate with test validation

```bash
npm run generate:app emergency-mgmt --with-tests
```

## Error Handling

### Pre-flight Failure

```
❌ Error: No manifests found for app 'my-app'
   Expected: manifests/my-app/*.json

   Fix: Create manifests first, then run generate:app
```

Action: Create manifests and retry.

### Generator Failure

```
✓ Generated schemas
✓ Generated migrations
❌ Failed: generate:routes
   Error: Invalid route definition in Incident.json

   Steps completed: 2/10
```

Action: Fix the error in manifest, then re-run `generate:app`.

### Post-Generation Failure

```
❌ Missing UI files:
   - generated/web/components/incidents/IncidentList.vue
   - generated/web/composables/useIncidents.ts
```

Action: Check why UI generator failed, fix issue, re-run `generate:app`.

### Readiness Failure

```
❌ Tests failed: 3 failing

   App is generated but may have issues.
   Review test failures before running.
```

Action: Review test output, fix issues, optionally re-run with `--with-tests`.

## Idempotent Operation

The orchestrator is safe to run multiple times:
- First run → Full init + generation
- Subsequent runs → Regeneration only (preserves custom code)
- Always validates before and after

## Advanced Usage

### Manual Steps

For granular control, use individual generator commands:

```bash
npm run generate:routes emergency-mgmt
npm run generate:ui emergency-mgmt
```

### Troubleshooting

**Check what files were generated:**
```bash
ls -la apps/<app-name>/generated/api/
ls -la apps/<app-name>/generated/web/
```

**Manually run specific validator:**
```typescript
import { PreFlightValidator } from './src/orchestrator/validators.js';
const validator = new PreFlightValidator();
const result = validator.checkManifestsExist('my-app');
console.log(result);
```

**Run tests manually:**
```bash
cd apps/<app-name>
npm test
```

## Architecture

See `docs/plans/2026-02-05-app-generation-orchestrator-design.md` for full design details.
