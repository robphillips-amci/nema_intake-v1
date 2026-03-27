# Automation Pipeline

Complete automation for generating API code from entity manifests.

## Overview

The Cohesive platform uses GitHub Actions to automatically generate all API code when manifests change. This ensures consistency and eliminates manual coding errors.

## Architecture

```
Manifests (git) → GitHub Actions → Generated Code → PR → Review → Deploy
```

## Generators

### 1. OpenAPI Generator
- **Input:** `manifests/**/*.json`
- **Output:** `docs/api/openapi.yaml`
- **Command:** `npm run generate:openapi`

Generates OpenAPI 3.1 specification with:
- CRUD endpoints for all entities
- Lifecycle transition endpoints
- Capability-driven endpoints (audit, assignment, etc.)
- Reusable schemas and components

### 2. Route Generator
- **Input:** `manifests/**/*.json`
- **Output:** `src/routes/generated.ts`
- **Command:** `npm run generate:routes`

Generates Express route handlers with:
- CRUD operations (list, create, get, update, delete)
- State transition handlers
- Capability-specific handlers
- TODO comments for implementation

### 3. Schema Generator
- **Input:** `manifests/**/*.json`
- **Output:** `src/schemas/generated.ts`
- **Command:** `npm run generate:schemas`

Generates Zod validation schemas with:
- Runtime type validation
- TypeScript type inference
- Required/optional field handling
- Enum validation

### 4. Migration Generator
- **Input:** `manifests/**/*.json`
- **Output:** `migrations/generated.sql`
- **Command:** `npm run generate:migrations`

Generates PostgreSQL DDL with:
- CREATE TABLE statements
- Governance columns (tenant_id, version, etc.)
- Lifecycle state columns with CHECK constraints
- Capability-specific columns
- Indexes for performance

## Workflows

### Generate Code Workflow
**Trigger:** Push to `manifests/**/*.json`

**Steps:**
1. Generate OpenAPI spec
2. Generate routes
3. Generate schemas
4. Generate migrations
5. Auto-commit to same branch

**File:** `.github/workflows/generate-code.yml`

### Validation Workflow
**Trigger:** Pull request

**Steps:**
1. Run all tests
2. Type check TypeScript
3. Lint code
4. Validate OpenAPI spec
5. Validate manifest JSON

**File:** `.github/workflows/validate.yml`

### Create PR Workflow
**Trigger:** Manual dispatch

**Steps:**
1. Create feature branch
2. Generate all code
3. Run tests
4. Create PR with description
5. Assign reviewers

**File:** `.github/workflows/create-pr-from-manifests.yml`

## Usage

### Local Development

Generate all code locally:
```bash
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
```

Run tests:
```bash
npm run test:run
```

### CI/CD Flow

1. **Edit manifests** in `manifests/{namespace}/{entity}.json`
2. **Commit and push** to feature branch
3. **Generate code workflow** runs automatically
4. **Generated code** committed to branch
5. **Create PR** manually or via workflow
6. **Validation workflow** runs on PR
7. **Review and merge** PR
8. **Deploy** to production

## Examples

### Add New Entity

1. Create manifest: `manifests/emergency/Alert.json`
2. Push to branch
3. GitHub Actions generates:
   - OpenAPI paths for Alert
   - Route handlers for Alert
   - Zod schema for Alert
   - Migration for alerts table
4. Review PR and merge

### Modify Existing Entity

1. Edit manifest: `manifests/emergency/Incident.json`
2. Add new field or capability
3. Push to branch
4. GitHub Actions regenerates all artifacts
5. Review changes in PR

## Best Practices

- **Never manually edit generated files** - They will be overwritten
- **Always run tests before pushing** - Use `npm run test:run`
- **Review generated code in PR** - Ensure it matches expectations
- **Keep manifests in sync** - Use git as source of truth
- **Version migrations** - Add timestamps to migration filenames

## Troubleshooting

**Workflow fails:**
- Check manifest JSON is valid
- Ensure all tests pass locally
- Review workflow logs in GitHub Actions

**Generated code has errors:**
- Validate manifest against schema
- Check field types are supported
- Verify capability bindings are correct

**Merge conflicts:**
- Regenerate code after resolving manifest conflicts
- Never manually merge generated files
