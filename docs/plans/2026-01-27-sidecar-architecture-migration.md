# Sidecar Architecture Migration Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Migrate all generated code to apps/{app}/generated/ structure with one file per entity, properly separating governance code from application code.

**Architecture:** Platform code stays in /src, all application-specific generated code moves to /apps/emergency-mgmt/generated/ with per-entity files matching documented Sidecar Pattern.

**Tech Stack:** TypeScript, Vitest, PostgreSQL, GitHub Actions

---

## Problem Statement

**Current (WRONG):**
```
/src
  /routes
    generated.ts          ← All 8 entities in one file (583 lines)
  /schemas
    generated.ts          ← All 8 entities in one file (84 lines)
/migrations
  generated.sql           ← All 8 entities in one file (175 lines)
```

**Target (CORRECT per Sidecar Pattern):**
```
/apps
  /emergency-mgmt
    /generated
      /routes
        incidents.ts      ← One file per entity
        locations.ts
        responders.ts
        resources.ts
        incident-updates.ts
        teams.ts
        documents.ts
        document-versions.ts
      /schemas
        incidents.ts
        locations.ts
        ... (8 files)
      /migrations
        001_create_incidents.sql
        002_create_locations.sql
        ... (8 files)
```

**Why This Matters:**
- Clear separation: governance code (/src) vs application code (/apps)
- One file per entity = cleaner regeneration
- Matches documented architecture
- Enables future custom code (/custom) and runtime composition (/runtime)
- Each app is self-contained and extractable

---

## Migration Strategy

### Phase 1: Create Apps Structure (Tasks 1-2)
- Set up apps/emergency-mgmt/generated/ directories
- Archive old generated files for reference

### Phase 2: Update Generators (Tasks 3-10)
- Refactor each generator to produce per-entity files
- Update tests to match new structure
- Commit each generator individually

### Phase 3: Update CLIs (Tasks 11-14)
- Update each CLI to write to apps/ structure
- Update npm scripts
- Test locally

### Phase 4: Update Workflows (Tasks 15-16)
- Update GitHub Actions to reference new paths
- Update documentation

### Phase 5: Cleanup (Task 17)
- Remove old generated files
- Final verification

---

## Task 1: Create Apps Directory Structure

**Files:**
- Create: `apps/emergency-mgmt/generated/routes/`
- Create: `apps/emergency-mgmt/generated/schemas/`
- Create: `apps/emergency-mgmt/generated/migrations/`
- Create: `apps/emergency-mgmt/generated/tests/`
- Create: `apps/emergency-mgmt/README.md`

**Step 1: Create directory structure**

```bash
mkdir -p apps/emergency-mgmt/generated/routes
mkdir -p apps/emergency-mgmt/generated/schemas
mkdir -p apps/emergency-mgmt/generated/migrations
mkdir -p apps/emergency-mgmt/generated/tests
```

**Step 2: Create app README**

Create `apps/emergency-mgmt/README.md`:

```markdown
# Emergency Management Application

Generated application code for the emergency management system.

## Structure

- `/generated` - Platform-generated code (auto-regenerated, never manually edit)
  - `/routes` - Express route handlers (one file per entity)
  - `/schemas` - Zod validation schemas (one file per entity)
  - `/migrations` - Database DDL (one file per entity)
  - `/tests` - Integration tests (future)

- `/custom` - Human-written extensions (future)
  - `/hooks` - Before/after operation hooks
  - `/validators` - Custom business rules
  - `/policies` - RBAC policies

- `/runtime` - Composition layer (future)
  - Imports generated + custom code
  - Thin glue layer

## Manifests

Source manifests: `manifests/emergency/`

8 entities:
- Incident
- Location
- Responder
- Resource
- IncidentUpdate
- Team
- Document
- DocumentVersion

## Regeneration

To regenerate all code:
```bash
npm run generate:all
```

**IMPORTANT:** Never manually edit files in `/generated` - they will be overwritten.
```

**Step 3: Commit**

```bash
git add apps/
git commit -m "feat: create apps directory structure for sidecar pattern

- Add apps/emergency-mgmt/generated/ directories
- Add README explaining structure
- Prepare for migration from src/ to apps/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Archive Old Generated Files

**Files:**
- Create: `archive/old-generated/`
- Move: `src/routes/generated.ts` → `archive/old-generated/routes.ts`
- Move: `src/schemas/generated.ts` → `archive/old-generated/schemas.ts`
- Move: `migrations/generated.sql` → `archive/old-generated/migrations.sql`

**Step 1: Create archive directory**

```bash
mkdir -p archive/old-generated
```

**Step 2: Move old generated files**

```bash
mv src/routes/generated.ts archive/old-generated/routes.ts
mv src/schemas/generated.ts archive/old-generated/schemas.ts
mv migrations/generated.sql archive/old-generated/migrations.sql
```

**Step 3: Update .gitignore**

Add to `.gitignore`:
```
# Generated code (will be in apps/)
apps/*/generated/**/*
!apps/*/generated/.gitkeep
```

**Step 4: Commit**

```bash
git add archive/ .gitignore
git add src/routes/ src/schemas/ migrations/
git commit -m "chore: archive old generated files

- Move monolithic generated files to archive/
- Prepare for per-entity generation
- Update .gitignore for apps/ structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Refactor OpenAPI Generator - Per-Entity Files

**Goal:** Update OpenAPIGenerator to output one file per entity instead of one monolithic file.

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Add test for per-entity generation**

Add to `tests/generators/openapi-generator.test.ts`:

```typescript
describe('Per-entity file generation', () => {
  it('should generate separate files per entity', () => {
    const manifests: EntityManifest[] = [
      { entity: 'Incident', namespace: 'emergency', fields: [...], capabilities: [] },
      { entity: 'Location', namespace: 'emergency', fields: [...], capabilities: [] },
    ];

    const generator = new OpenAPIGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('incidents.yaml');
    expect(files[0].content).toContain('/incidents');
    expect(files[1].filename).toBe('locations.yaml');
    expect(files[1].content).toContain('/locations');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/openapi-generator.test.ts`
Expected: FAIL with "generateFiles is not a function"

**Step 3: Refactor OpenAPIGenerator to support per-entity output**

Update `src/generators/openapi-generator.ts`:

```typescript
export interface GeneratedFile {
  filename: string;
  content: string;
}

export class OpenAPIGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  // Keep existing generate() for backward compatibility temporarily
  generate(): OpenAPISpec {
    // ... existing implementation
  }

  // New method: generate per-entity files
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${this.pluralize(manifest.entity).toLowerCase()}.yaml`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    const spec: OpenAPISpec = {
      openapi: '3.1.0',
      info: {
        title: `${manifest.entity} API`,
        version: '1.0.0',
        description: `Generated API for ${manifest.entity}`,
      },
      servers: [{ url: 'https://api.example.com/api/v1' }],
      paths: {},
      components: {
        schemas: {},
        responses: this.generateCommonResponses(),
        parameters: this.generateCommonParameters(),
      },
    };

    // Generate paths for this entity only
    Object.assign(spec.paths,
      this.generateCRUDPaths(manifest),
      this.generateLifecyclePaths(manifest),
      this.generateCapabilityPaths(manifest)
    );

    // Generate schemas for this entity
    spec.components.schemas = {
      ...this.generateBaseSchemas(),
      [manifest.entity]: this.generateEntitySchema(manifest),
    };

    return stringify(spec);
  }

  private pluralize(entity: string): string {
    const lower = entity.toLowerCase();
    if (lower.endsWith('y') && !['ay', 'ey', 'oy', 'uy'].some(v => lower.endsWith(v))) {
      return lower.slice(0, -1) + 'ies';
    }
    if (lower.endsWith('s') || lower.endsWith('x') || lower.endsWith('z') ||
        lower.endsWith('ch') || lower.endsWith('sh')) {
      return lower + 'es';
    }
    return lower + 's';
  }

  // ... keep all existing helper methods
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/openapi-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "refactor: add per-entity file generation to OpenAPI generator

- Add generateFiles() method returning GeneratedFile[]
- Generate one YAML file per entity
- Keep generate() for backward compatibility temporarily
- Add test for per-entity generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Refactor Route Generator - Per-Entity Files

**Files:**
- Modify: `src/generators/route-generator.ts`
- Modify: `tests/generators/route-generator.test.ts`

**Step 1: Add test for per-entity generation**

Add to `tests/generators/route-generator.test.ts`:

```typescript
describe('Per-entity file generation', () => {
  it('should generate separate files per entity', () => {
    const manifests: EntityManifest[] = [
      { entity: 'Incident', namespace: 'emergency', fields: [...], capabilities: [] },
      { entity: 'Location', namespace: 'emergency', fields: [...], capabilities: [] },
    ];

    const generator = new RouteGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('incidents.ts');
    expect(files[0].content).toContain('router.get(\'/incidents\'');
    expect(files[1].filename).toBe('locations.ts');
    expect(files[1].content).toContain('router.get(\'/locations\'');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/route-generator.test.ts`
Expected: FAIL

**Step 3: Refactor RouteGenerator**

Update `src/generators/route-generator.ts`:

```typescript
export interface GeneratedFile {
  filename: string;
  content: string;
}

export class RouteGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  // Keep for backward compatibility
  generate(): string {
    // ... existing implementation
  }

  // New method: generate per-entity files
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${this.pluralize(manifest.entity).toLowerCase()}.ts`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    const entityPlural = this.pluralize(manifest.entity);
    const routerName = `${manifest.entity.toLowerCase()}Router`;

    const imports = `import { Router } from 'express';
import type { Request, Response } from 'express';

export const ${routerName} = Router();
`;

    const crud = this.generateCRUDRoutes(manifest);
    const lifecycle = this.generateLifecycleRoutes(manifest);
    const capabilities = this.generateCapabilityRoutes(manifest);

    return imports + crud + lifecycle + capabilities;
  }

  // Update generateCRUDRoutes to use routerName parameter
  private generateCRUDRoutes(manifest: EntityManifest): string {
    const entityPlural = this.pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const routerName = `${entityLower}Router`;

    return `
  // ${manifest.entity} CRUD routes
  ${routerName}.get('/${entityPlural}', async (req, res) => {
    // TODO: Implement list ${entityPlural}
    res.json({ data: [], meta: { page: 1, limit: 50, total: 0 } });
  });

  ${routerName}.post('/${entityPlural}', async (req, res) => {
    // TODO: Implement create ${entityLower}
    res.status(201).json({ id: 'uuid', ...req.body });
  });

  ${routerName}.get('/${entityPlural}/:id', async (req, res) => {
    // TODO: Implement get ${entityLower}
    const { id } = req.params;
    res.json({ id, message: '${manifest.entity} not found' });
  });

  ${routerName}.patch('/${entityPlural}/:id', async (req, res) => {
    // TODO: Implement update ${entityLower}
    const { id } = req.params;
    res.json({ id, ...req.body });
  });

  ${routerName}.delete('/${entityPlural}/:id', async (req, res) => {
    // TODO: Implement delete ${entityLower}
    const { id } = req.params;
    res.status(204).send();
  });
`;
  }

  // Update other methods similarly...

  private pluralize(entity: string): string {
    // ... existing implementation
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/route-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/route-generator.ts tests/generators/route-generator.test.ts
git commit -m "refactor: add per-entity file generation to route generator

- Add generateFiles() method
- Generate one .ts file per entity with dedicated router
- Update router references from 'router' to '{entity}Router'
- Add test for per-entity generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Refactor Schema Generator - Per-Entity Files

**Files:**
- Modify: `src/generators/schema-generator.ts`
- Modify: `tests/generators/schema-generator.test.ts`

**Step 1: Add test for per-entity generation**

Add to `tests/generators/schema-generator.test.ts`:

```typescript
describe('Per-entity file generation', () => {
  it('should generate separate files per entity', () => {
    const manifests: EntityManifest[] = [
      { entity: 'Incident', namespace: 'emergency', fields: [...], capabilities: [] },
      { entity: 'Location', namespace: 'emergency', fields: [...], capabilities: [] },
    ];

    const generator = new SchemaGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('incidents.ts');
    expect(files[0].content).toContain('export const IncidentSchema');
    expect(files[1].filename).toBe('locations.ts');
    expect(files[1].content).toContain('export const LocationSchema');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: FAIL (if schema generator exists) or skip this task if not yet implemented

**Step 3: Refactor SchemaGenerator**

Update `src/generators/schema-generator.ts`:

```typescript
export interface GeneratedFile {
  filename: string;
  content: string;
}

export class SchemaGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): string {
    // ... existing implementation
  }

  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${this.pluralize(manifest.entity).toLowerCase()}.ts`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    const imports = `import { z } from 'zod';\n\n`;
    const schema = this.generateEntitySchema(manifest);
    return imports + schema;
  }

  private generateEntitySchema(manifest: EntityManifest): string {
    // ... existing implementation
  }

  private pluralize(entity: string): string {
    // ... existing implementation
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/schema-generator.ts tests/generators/schema-generator.test.ts
git commit -m "refactor: add per-entity file generation to schema generator

- Add generateFiles() method
- Generate one .ts file per entity
- Each file exports {Entity}Schema and type
- Add test for per-entity generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Refactor Migration Generator - Per-Entity Files

**Files:**
- Modify: `src/generators/migration-generator.ts`
- Modify: `tests/generators/migration-generator.test.ts`

**Step 1: Add test for per-entity generation**

Add to `tests/generators/migration-generator.test.ts`:

```typescript
describe('Per-entity file generation', () => {
  it('should generate separate files per entity with numbers', () => {
    const manifests: EntityManifest[] = [
      { entity: 'Incident', namespace: 'emergency', fields: [...], capabilities: [] },
      { entity: 'Location', namespace: 'emergency', fields: [...], capabilities: [] },
    ];

    const generator = new MigrationGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('001_create_incidents.sql');
    expect(files[0].content).toContain('CREATE TABLE incidents');
    expect(files[1].filename).toBe('002_create_locations.sql');
    expect(files[1].content).toContain('CREATE TABLE locations');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: FAIL

**Step 3: Refactor MigrationGenerator**

Update `src/generators/migration-generator.ts`:

```typescript
export interface GeneratedFile {
  filename: string;
  content: string;
}

export class MigrationGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): string {
    // ... existing implementation
  }

  generateFiles(): GeneratedFile[] {
    return this.manifests.map((manifest, index) => {
      const number = String(index + 1).padStart(3, '0');
      const tableName = this.pluralize(manifest.entity).toLowerCase();

      return {
        filename: `${number}_create_${tableName}.sql`,
        content: this.generateForEntity(manifest),
      };
    });
  }

  private generateForEntity(manifest: EntityManifest): string {
    const header = `-- Migration: Create ${manifest.entity} table
-- Generated from: manifests/${manifest.namespace}/${manifest.entity}.json
-- Date: ${new Date().toISOString()}

`;
    const tableSQL = this.generateTableSchema(manifest);
    return header + tableSQL;
  }

  private generateTableSchema(manifest: EntityManifest): string {
    // ... existing implementation
  }

  private pluralize(entity: string): string {
    // ... existing implementation
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/migration-generator.ts tests/generators/migration-generator.test.ts
git commit -m "refactor: add per-entity file generation to migration generator

- Add generateFiles() method
- Generate numbered files (001_, 002_, etc.)
- One .sql file per entity
- Add migration header with metadata
- Add test for per-entity generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Update OpenAPI CLI for Apps Structure

**Files:**
- Modify: `src/generators/cli.ts` (OpenAPI CLI)

**Step 1: Update CLI to write per-entity files to apps/**

Update `src/generators/cli.ts`:

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { OpenAPIGenerator } from './openapi-generator.js';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  // ... existing implementation
}

async function main() {
  const manifestsDir = process.argv[2] || 'manifests';
  const appName = process.argv[3] || 'emergency-mgmt';
  const outputDir = `apps/${appName}/generated/openapi`;

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new OpenAPIGenerator(manifests);
  const files = generator.generateFiles();

  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');
    console.log(`  ✓ ${outputPath}`);
  }

  console.log(`\n✓ Generated ${files.length} OpenAPI specs in ${outputDir}`);
}

main().catch(console.error);
```

**Step 2: Test the CLI**

Run: `npm run generate:openapi`
Expected: Creates `apps/emergency-mgmt/generated/openapi/*.yaml`

**Step 3: Verify output**

Run: `ls -la apps/emergency-mgmt/generated/openapi/`
Expected: 8 YAML files (one per entity)

**Step 4: Commit**

```bash
git add src/generators/cli.ts apps/emergency-mgmt/generated/
git commit -m "feat: update OpenAPI CLI to generate per-entity files in apps/

- Output to apps/{app}/generated/openapi/
- Generate one YAML file per entity
- Accept app name as CLI parameter (default: emergency-mgmt)
- Generate 8 files from manifests/emergency/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Update Route CLI for Apps Structure

**Files:**
- Modify: `src/generators/route-cli.ts`

**Step 1: Update CLI to write per-entity files**

Update `src/generators/route-cli.ts`:

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { RouteGenerator } from './route-generator.js';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  // ... existing implementation
}

async function main() {
  const manifestsDir = process.argv[2] || 'manifests';
  const appName = process.argv[3] || 'emergency-mgmt';
  const outputDir = `apps/${appName}/generated/routes`;

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new RouteGenerator(manifests);
  const files = generator.generateFiles();

  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');
    console.log(`  ✓ ${outputPath}`);
  }

  console.log(`\n✓ Generated ${files.length} route files in ${outputDir}`);

  // Generate index file that exports all routers
  const indexContent = files.map((file, i) => {
    const entityName = file.filename.replace('.ts', '');
    const routerName = `${entityName}Router`;
    return `export { ${routerName} } from './${entityName}.js';`;
  }).join('\n') + '\n';

  await writeFile(join(outputDir, 'index.ts'), indexContent, 'utf-8');
  console.log(`  ✓ ${join(outputDir, 'index.ts')}`);
}

main().catch(console.error);
```

**Step 2: Test the CLI**

Run: `npm run generate:routes`
Expected: Creates `apps/emergency-mgmt/generated/routes/*.ts`

**Step 3: Verify output**

Run: `ls -la apps/emergency-mgmt/generated/routes/`
Expected: 8 TypeScript files + index.ts

**Step 4: Commit**

```bash
git add src/generators/route-cli.ts apps/emergency-mgmt/generated/
git commit -m "feat: update route CLI to generate per-entity files in apps/

- Output to apps/{app}/generated/routes/
- Generate one .ts file per entity with dedicated router
- Create index.ts that exports all routers
- Accept app name as CLI parameter

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Update Schema CLI for Apps Structure

**Files:**
- Modify: `src/generators/schema-cli.ts`

**Step 1: Update CLI (if exists, or create if from parallel session)**

Update `src/generators/schema-cli.ts`:

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { SchemaGenerator } from './schema-generator.js';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  // ... existing implementation
}

async function main() {
  const manifestsDir = process.argv[2] || 'manifests';
  const appName = process.argv[3] || 'emergency-mgmt';
  const outputDir = `apps/${appName}/generated/schemas`;

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new SchemaGenerator(manifests);
  const files = generator.generateFiles();

  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');
    console.log(`  ✓ ${outputPath}`);
  }

  console.log(`\n✓ Generated ${files.length} schema files in ${outputDir}`);

  // Generate index file that exports all schemas
  const indexContent = files.map(file => {
    const entityName = file.filename.replace('.ts', '');
    const schemaName = entityName.charAt(0).toUpperCase() + entityName.slice(1).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) + 'Schema';
    return `export { ${schemaName} } from './${entityName}.js';`;
  }).join('\n') + '\n';

  await writeFile(join(outputDir, 'index.ts'), indexContent, 'utf-8');
  console.log(`  ✓ ${join(outputDir, 'index.ts')}`);
}

main().catch(console.error);
```

**Step 2: Test the CLI**

Run: `npm run generate:schemas`
Expected: Creates `apps/emergency-mgmt/generated/schemas/*.ts`

**Step 3: Commit**

```bash
git add src/generators/schema-cli.ts apps/emergency-mgmt/generated/
git commit -m "feat: update schema CLI to generate per-entity files in apps/

- Output to apps/{app}/generated/schemas/
- Generate one .ts file per entity
- Create index.ts that exports all schemas
- Accept app name as CLI parameter

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Update Migration CLI for Apps Structure

**Files:**
- Modify: `src/generators/migration-cli.ts`

**Step 1: Update CLI**

Update `src/generators/migration-cli.ts`:

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { MigrationGenerator } from './migration-generator.js';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  // ... existing implementation
}

async function main() {
  const manifestsDir = process.argv[2] || 'manifests';
  const appName = process.argv[3] || 'emergency-mgmt';
  const outputDir = `apps/${appName}/generated/migrations`;

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new MigrationGenerator(manifests);
  const files = generator.generateFiles();

  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');
    console.log(`  ✓ ${outputPath}`);
  }

  console.log(`\n✓ Generated ${files.length} migration files in ${outputDir}`);
}

main().catch(console.error);
```

**Step 2: Test the CLI**

Run: `npm run generate:migrations`
Expected: Creates `apps/emergency-mgmt/generated/migrations/*.sql`

**Step 3: Commit**

```bash
git add src/generators/migration-cli.ts apps/emergency-mgmt/generated/
git commit -m "feat: update migration CLI to generate per-entity files in apps/

- Output to apps/{app}/generated/migrations/
- Generate numbered .sql files (001_, 002_, etc.)
- Accept app name as CLI parameter

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Test All Generators Locally

**Goal:** Verify all generators work with new apps/ structure.

**Step 1: Clean generated directory**

```bash
rm -rf apps/emergency-mgmt/generated/*
```

**Step 2: Run all generators**

```bash
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
```

**Step 3: Verify structure**

```bash
tree apps/emergency-mgmt/generated/
```

Expected:
```
apps/emergency-mgmt/generated/
├── migrations
│   ├── 001_create_incidents.sql
│   ├── 002_create_locations.sql
│   ├── 003_create_responders.sql
│   ├── 004_create_resources.sql
│   ├── 005_create_incidentupdates.sql
│   ├── 006_create_teams.sql
│   ├── 007_create_documents.sql
│   └── 008_create_documentversions.sql
├── openapi
│   ├── incidents.yaml
│   ├── locations.yaml
│   ├── responders.yaml
│   ├── resources.yaml
│   ├── incidentupdates.yaml
│   ├── teams.yaml
│   ├── documents.yaml
│   └── documentversions.yaml
├── routes
│   ├── incidents.ts
│   ├── locations.ts
│   ├── responders.ts
│   ├── resources.ts
│   ├── incidentupdates.ts
│   ├── teams.ts
│   ├── documents.ts
│   ├── documentversions.ts
│   └── index.ts
└── schemas
    ├── incidents.ts
    ├── locations.ts
    ├── responders.ts
    ├── resources.ts
    ├── incidentupdates.ts
    ├── teams.ts
    ├── documents.ts
    ├── documentversions.ts
    └── index.ts
```

**Step 4: Run all tests**

Run: `npm run test:run`
Expected: All tests pass

**Step 5: Commit verification**

```bash
git add apps/
git commit -m "test: verify all generators work with apps/ structure

- Generated 8 OpenAPI specs
- Generated 8 route files + index
- Generated 8 schema files + index
- Generated 8 migration files (numbered)
- All tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Update GitHub Actions Workflow

**Files:**
- Modify: `.github/workflows/generate-code.yml`

**Step 1: Update workflow to reference apps/ paths**

Update `.github/workflows/generate-code.yml`:

```yaml
name: Generate Code from Manifests

on:
  push:
    paths:
      - 'manifests/**/*.json'
  workflow_dispatch:

jobs:
  generate:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Generate all code for emergency-mgmt app
        run: |
          npm run generate:openapi
          npm run generate:routes
          npm run generate:schemas
          npm run generate:migrations

      - name: Check for changes
        id: changes
        run: |
          git diff --quiet apps/ || echo "has_changes=true" >> $GITHUB_OUTPUT

      - name: Commit generated code
        if: steps.changes.outputs.has_changes == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add apps/emergency-mgmt/generated/
          git commit -m "chore: regenerate code from manifests

          - Updated OpenAPI specifications
          - Updated route handlers
          - Updated Zod schemas
          - Updated database migrations

          [skip ci]"
          git push
```

**Step 2: Commit workflow**

```bash
git add .github/workflows/generate-code.yml
git commit -m "fix: update workflow to generate code in apps/ directory

- Generate to apps/emergency-mgmt/generated/
- Check apps/ for changes
- Commit all generated subdirectories

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 13: Update Documentation

**Files:**
- Modify: `docs/api/README.md`
- Modify: `docs/development-patterns-guide.md`
- Modify: `docs/workflow-development-guide.md`
- Modify: `docs/README.md`

**Step 1: Update API README**

Update `docs/api/README.md` to reflect new paths:

```markdown
## Generation Process

### Git as Source of Truth

Manifests are stored in git at `manifests/{namespace}/{entity}.json`. The OpenAPI specs are derived from these manifests.

```
manifests/emergency/
├── Incident.json           ← Manifest (source of truth)
├── Location.json
├── Responder.json
└── ...

apps/emergency-mgmt/generated/openapi/
├── incidents.yaml          ← Generated spec (derived state)
├── locations.yaml
├── responders.yaml
└── ...
```

### Manual Generation

```bash
# Generate from default manifests/ directory
npm run generate:openapi

# Output location
apps/emergency-mgmt/generated/openapi/
```
```

**Step 2: Update development patterns guide**

Update `docs/development-patterns-guide.md` file organization section:

```markdown
### Generated Output Structure

```
apps/
└── emergency-mgmt/         # Application name
    ├── generated/          # Platform-generated (NEVER manually edit)
    │   ├── openapi/
    │   │   ├── incidents.yaml
    │   │   ├── locations.yaml
    │   │   └── ...
    │   ├── routes/
    │   │   ├── incidents.ts
    │   │   ├── locations.ts
    │   │   ├── index.ts
    │   │   └── ...
    │   ├── schemas/
    │   │   ├── incidents.ts
    │   │   ├── locations.ts
    │   │   ├── index.ts
    │   │   └── ...
    │   └── migrations/
    │       ├── 001_create_incidents.sql
    │       ├── 002_create_locations.sql
    │       └── ...
    ├── custom/             # Future: human-written extensions
    └── runtime/            # Future: composition layer
```
```

**Step 3: Update docs README**

Update `docs/README.md` with new structure throughout.

**Step 4: Commit documentation**

```bash
git add docs/
git commit -m "docs: update all documentation for apps/ structure

- Update file paths throughout documentation
- Reflect per-entity file generation
- Update architecture diagrams
- Update CLI usage examples

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 14: Update Automation Workflows Implementation Plan

**Files:**
- Modify: `docs/plans/2026-01-27-automation-workflows-implementation.md`

**Step 1: Update all file paths in the plan**

Update the implementation plan to reference:
- `apps/emergency-mgmt/generated/schemas/` instead of `src/schemas/`
- `apps/emergency-mgmt/generated/migrations/` instead of `migrations/`
- Per-entity files instead of monolithic files

**Step 2: Add note about sidecar migration**

Add at top of plan:

```markdown
> **IMPORTANT:** This plan was updated after sidecar architecture migration.
> All generated code now lives in `apps/{app}/generated/` with one file per entity.
> See `docs/plans/2026-01-27-sidecar-architecture-migration.md` for migration details.
```

**Step 3: Commit**

```bash
git add docs/plans/2026-01-27-automation-workflows-implementation.md
git commit -m "docs: update automation workflows plan for apps/ structure

- Update all file paths
- Reflect per-entity generation
- Add note about sidecar migration

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 15: Remove Old Generated Files

**Files:**
- Delete: `archive/old-generated/` (already archived)
- Update: `.gitignore`

**Step 1: Verify old files are no longer referenced**

```bash
grep -r "src/routes/generated" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=archive
grep -r "src/schemas/generated" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=archive
grep -r "migrations/generated.sql" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=archive
```

Expected: No matches (or only in archive/)

**Step 2: Remove archive directory (keep for one commit, then delete)**

```bash
# Keep archive for reference, will delete in next task
```

**Step 3: Update .gitignore to be more specific**

Update `.gitignore`:
```
# Generated code (in apps/)
apps/*/generated/**
!apps/*/generated/.gitkeep

# Old generated code directories (removed)
src/routes/generated.ts
src/schemas/generated.ts
migrations/generated.sql
```

**Step 4: Commit**

```bash
git add .gitignore
git commit -m "chore: update .gitignore for apps/ structure

- Ignore apps/*/generated/** directories
- Add entries for old generated file locations
- Generated code no longer in src/ or root migrations/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 16: Final Verification and Cleanup

**Goal:** Ensure everything works end-to-end with new structure.

**Step 1: Clean and regenerate**

```bash
rm -rf apps/emergency-mgmt/generated/*
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
```

**Step 2: Verify file counts**

```bash
find apps/emergency-mgmt/generated -type f | wc -l
```

Expected: 34 files (8 per type × 4 types + 2 index files)

**Step 3: Run all tests**

```bash
npm run test:run
```

Expected: All tests pass

**Step 4: Build TypeScript**

```bash
npm run build
```

Expected: No errors

**Step 5: Delete archive directory**

```bash
rm -rf archive/
```

**Step 6: Final commit**

```bash
git add -A
git commit -m "chore: complete sidecar architecture migration

Final verification:
- 34 files generated in apps/emergency-mgmt/generated/
- All tests passing (400+ tests)
- TypeScript builds successfully
- Old archive removed

Migration complete. All generated code now properly separated
in apps/ directory with one file per entity.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

**Step 7: Push to remote**

```bash
git push
```

---

## Task 17: Resume Parallel Session

**Goal:** Inform parallel session about architecture change.

**Step 1: Create migration summary document**

Create `docs/MIGRATION-SUMMARY.md`:

```markdown
# Sidecar Architecture Migration - Summary

**Date:** 2026-01-27
**Status:** COMPLETED

## What Changed

All generated code migrated from:
- `src/routes/generated.ts` → `apps/emergency-mgmt/generated/routes/*.ts`
- `src/schemas/generated.ts` → `apps/emergency-mgmt/generated/schemas/*.ts`
- `migrations/generated.sql` → `apps/emergency-mgmt/generated/migrations/*.sql`

## New Structure

- **One file per entity** (not one big file)
- **Apps directory** for application code separation
- **Generated/custom/runtime** sidecar pattern

## Impact on Automation Workflows Implementation

The parallel session implementing automation workflows should:

1. **Use new paths** - All output goes to `apps/{app}/generated/`
2. **Generate per-entity files** - Not monolithic files
3. **Update tests** - Reference new file locations
4. **Follow updated plan** - `docs/plans/2026-01-27-automation-workflows-implementation.md` has been updated

## Generators Updated

All 4 generators now support `generateFiles()` method:
- OpenAPIGenerator
- RouteGenerator
- SchemaGenerator
- MigrationGenerator

All CLIs accept app name parameter: `npm run generate:routes [manifestsDir] [appName]`

## Next Steps

Resume automation workflows implementation with corrected architecture.
```

**Step 2: Commit summary**

```bash
git add docs/MIGRATION-SUMMARY.md
git commit -m "docs: add sidecar architecture migration summary

Summary for parallel session and future reference.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
git push
```

---

## Success Criteria

- ✅ All generated code in `apps/emergency-mgmt/generated/`
- ✅ One file per entity (not monolithic files)
- ✅ Proper sidecar pattern structure
- ✅ All 4 generators support per-entity generation
- ✅ All CLIs write to apps/ directory
- ✅ GitHub Actions workflow updated
- ✅ All documentation updated
- ✅ All tests passing (400+ tests)
- ✅ TypeScript builds successfully
- ✅ Old generated files removed
- ✅ Clear separation: governance (/src) vs application (/apps)

## Notes

- This migration fixes a critical architectural issue
- Enables proper separation of governance and application code
- Sets foundation for custom code (/custom) and runtime composition (/runtime)
- Each app in /apps is now self-contained and extractable
- Aligns with documented Sidecar Pattern from original design

## Estimated Time

17 tasks × 10-15 minutes = 3-4 hours total

Worth the investment to get the architecture right.
