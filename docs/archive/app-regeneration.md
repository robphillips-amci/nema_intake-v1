# App Regeneration Workflow

> **📚 For day-to-day development workflows, see [App Development Guide](./app-development-guide.md).**
> This document focuses specifically on complete regeneration scenarios (deleting and recreating apps).

This document describes how to completely regenerate an app from manifests.

## What Gets Regenerated

The entire app can be regenerated from manifests stored in `manifests/{namespace}/`. The generators will recreate:

### Automatically Generated (from manifests)
- ✅ **Schemas** - Zod validation schemas with proper types
- ✅ **Repositories** - Database access layer with CRUD operations
- ✅ **Routes** - Express routes with validation and hooks
- ✅ **Migrations** - SQL migration files
- ✅ **Runtime** - Server setup, error handling, migrations runner
- ✅ **Custom Hooks** - Stub files for lifecycle hooks (if missing)
- ✅ **Tests** - API test suites with proper test data
- ✅ **Package Config** - package.json, tsconfig.json, Dockerfile

### Developer-Owned (generated once, then yours)
- 📝 **runtime/database.ts** - Connection pool configuration
- 📝 **runtime/index.ts** - Server startup script
- 📝 **runtime/middleware.ts** - Custom middleware
- 📝 **custom/hooks/*.ts** - Lifecycle hook implementations

## Complete Regeneration Steps

If you delete the entire app directory, here's how to regenerate it:

```bash
# 1. Delete the app (for testing - be careful!)
rm -rf apps/emergency-mgmt

# 2. Run the complete generation workflow
npm run generate:all

# This runs (in order):
# - generate:openapi    → OpenAPI specs
# - generate:routes     → Express routes
# - generate:schemas    → Zod schemas
# - generate:migrations → SQL migrations
# - generate:repositories → Database repositories
# - generate:runtime    → Runtime files (server, hooks loader, etc.)
# - generate:hooks      → Custom hook stub files
# - generate:tests      → API test suites

# 3. Install dependencies
cd apps/emergency-mgmt
npm install

# 4. Run migrations and tests
DATABASE_URL="..." DATABASE_SCHEMA="..." npm run migrate
DATABASE_URL="..." DATABASE_SCHEMA="..." npm test
```

## Expected Result

After regeneration:
- ✅ All generated code matches manifests
- ✅ Custom hooks directory structure exists with stub files
- ✅ Developer-owned files are created with sensible defaults
- ✅ All 92 tests pass
- ✅ App is ready to run

## Individual Generator Commands

You can also run generators individually:

```bash
# Generate specific parts
npm run generate:schemas emergency-mgmt      # Zod schemas
npm run generate:repositories emergency-mgmt # Database layer
npm run generate:routes emergency-mgmt       # API routes
npm run generate:migrations emergency-mgmt   # SQL migrations
npm run generate:runtime emergency-mgmt      # Server runtime
npm run generate:hooks emergency-mgmt        # Custom hooks stubs
npm run generate:ui emergency-mgmt           # Vue components
npm run generate:tests emergency-mgmt        # Test suites
```

## Hooks Generator Details

The hooks generator (`generate:hooks`) automatically:
1. Creates `apps/{app}/custom/hooks/` directory
2. Generates one stub file per entity (e.g., `documents.ts`, `incidents.ts`)
3. Includes TypeScript types from generated schemas
4. Provides commented examples for all lifecycle hooks
5. Skips files that already exist (developer-owned)

### Hook File Features

Each generated hook file includes:
- Proper TypeScript types (`Team`, `CreateTeam`, etc.)
- All 6 lifecycle hooks (beforeCreate, afterCreate, beforeUpdate, afterUpdate, beforeDelete, afterDelete)
- Clear documentation on when each hook runs
- Examples of common use cases
- All hooks commented out by default (optional)

### Example Hook File

```typescript
// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for teams
// These hooks are optional - only implement the ones you need

import type { Team, CreateTeam } from '../../generated/schemas/Team.js';

// Called before creating a new team
// Use this to validate, transform, or enrich data before persistence
// export async function beforeCreate(data: CreateTeam): Promise<CreateTeam> {
//   // Example: Add default values, validate business rules
//   return data;
// }

// ... more hooks ...
```

## Git-as-Source-of-Truth

The platform follows a **git-as-source-of-truth** architecture:

- **Source of Truth**: Manifests in `manifests/{namespace}/`
- **Derived State**: All generated code in `apps/{app}/generated/`
- **Developer Extensions**: Custom hooks in `apps/{app}/custom/`

The entire runtime can be regenerated from manifests at any time, making the system:
- **Reproducible**: Same manifests → same generated code
- **Auditable**: Changes tracked through manifest git history
- **Testable**: Can regenerate and test in clean environments
- **Deployable**: Can generate production builds from manifests

## CI/CD Integration

In a CI/CD pipeline, you can:
1. Clone repo
2. Run `npm run generate:all`
3. Run tests
4. Build Docker image
5. Deploy

No manual file creation needed - everything regenerates from manifests.
