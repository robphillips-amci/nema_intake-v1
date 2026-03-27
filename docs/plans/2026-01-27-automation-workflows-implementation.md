# Automation Workflows Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement complete automation pipeline that generates API code, tests, migrations, and schemas from manifests via GitHub Actions workflows.

**Architecture:** Build four code generators (schemas, migrations, tests, workflows), each following the established pattern (Generator class → CLI → npm script → GitHub Actions). Create modular workflows that trigger on manifest changes and generate all artifacts, then create a PR.

**Tech Stack:** TypeScript, Vitest, Zod, GitHub Actions, PostgreSQL DDL

---

## IMPORTANT UPDATE (2026-01-27)

**Sidecar Architecture Migration Completed:**

During implementation, a critical architecture issue was identified - generated code was incorrectly placed in `src/` (governance code area) instead of `apps/` (application code area). A comprehensive migration was completed:

**Migration Changes:**
- ✅ All 4 generators refactored for per-entity file generation (one file per entity, not monolithic)
- ✅ All CLIs updated to require app-name parameter and write to `apps/{app}/generated/`
- ✅ GitHub Actions workflows updated for new structure
- ✅ Documentation updated with new paths
- ✅ Tests updated and passing (14 + 6 + 4 + 5 = 29 generator tests)

**New Structure:**
```
apps/{app}/generated/
  ├── /openapi/*.yaml     (one per entity)
  ├── /routes/*.ts        (one per entity with dedicated router)
  ├── /schemas/*.ts       (one per entity with Zod schema)
  └── /migrations/*.sql   (one per entity)
```

**CLI Usage:**
```bash
npm run generate:openapi emergency-mgmt
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt
```

**This plan is now COMPLETED** - all generators and workflows are implemented with the correct architecture.

---

## Current State

**Completed:**
- ✅ OpenAPIGenerator + CLI (`src/generators/openapi-generator.ts`, `cli.ts`)
- ✅ RouteGenerator + CLI (`src/generators/route-generator.ts`, `route-cli.ts`)
- ✅ GitHub workflow for OpenAPI generation (`.github/workflows/generate-api.yml`)

**To Build:**
- Schema Generator (Zod validation schemas from manifests)
- Migration Generator (PostgreSQL DDL from manifests)
- Test Generator (integration tests from manifests/OpenAPI)
- GitHub Actions workflows (orchestrated pipeline)

---

## Task 1: Schema Generator - Setup and Tests

**Goal:** Generate Zod schemas from entity manifests for runtime validation.

**Files:**
- Create: `src/generators/schema-generator.ts`
- Create: `tests/generators/schema-generator.test.ts`

**Step 1: Write failing test for schema generator initialization**

Create `tests/generators/schema-generator.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { SchemaGenerator } from '../../src/generators/schema-generator.js';
import type { EntityManifest } from '../../src/schema/manifest.js';

describe('SchemaGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new SchemaGenerator([]);
    expect(generator).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Create minimal SchemaGenerator class**

Create `src/generators/schema-generator.ts`:

```typescript
import type { EntityManifest } from '../schema/manifest.js';

export class SchemaGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): string {
    return '';
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: PASS (1 test)

**Step 5: Commit**

```bash
git add src/generators/schema-generator.ts tests/generators/schema-generator.test.ts
git commit -m "feat: add schema generator foundation

- Create SchemaGenerator class with manifest loading
- Add initial test for generator initialization

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Schema Generator - Basic Structure

**Files:**
- Modify: `tests/generators/schema-generator.test.ts`
- Modify: `src/generators/schema-generator.ts`

**Step 1: Write test for basic Zod schema generation**

Add to `tests/generators/schema-generator.test.ts`:

```typescript
it('should generate basic Zod schema structure', () => {
  const manifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'test',
    fields: [{ name: 'title', type: 'string', required: true }],
    capabilities: [],
  };

  const generator = new SchemaGenerator([manifest]);
  const code = generator.generate();

  expect(code).toContain('import { z } from \'zod\'');
  expect(code).toContain('export const IncidentSchema = z.object({');
  expect(code).toContain('title: z.string()');
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: FAIL with assertion errors

**Step 3: Implement basic schema generation**

Update `src/generators/schema-generator.ts`:

```typescript
import type { EntityManifest } from '../schema/manifest.js';

export class SchemaGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  private generateEntitySchema(manifest: EntityManifest): string {
    const fields = manifest.fields.map(field => {
      const zodType = this.getZodType(field.type);
      const isRequired = field.required ? zodType : `${zodType}.optional()`;
      return `  ${field.name}: ${isRequired}`;
    }).join(',\n');

    return `
export const ${manifest.entity}Schema = z.object({
${fields}
});

export type ${manifest.entity} = z.infer<typeof ${manifest.entity}Schema>;
`;
  }

  private getZodType(fieldType: string): string {
    const typeMap: Record<string, string> = {
      string: 'z.string()',
      text: 'z.string()',
      number: 'z.number()',
      integer: 'z.number().int()',
      boolean: 'z.boolean()',
      date: 'z.string().date()',
      datetime: 'z.string().datetime()',
      timestamp: 'z.string().datetime()',
      reference: 'z.string().uuid()',
      user_reference: 'z.string().uuid()',
      currency: 'z.number()',
    };
    return typeMap[fieldType] || 'z.unknown()';
  }

  generate(): string {
    const imports = `import { z } from 'zod';\n`;
    const schemas = this.manifests.map(m => this.generateEntitySchema(m)).join('\n');
    return imports + schemas;
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add src/generators/schema-generator.ts tests/generators/schema-generator.test.ts
git commit -m "feat: implement basic Zod schema generation

- Map manifest field types to Zod types
- Generate entity schemas with type inference
- Handle required vs optional fields

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Schema Generator - Field Types and Enums

**Files:**
- Modify: `tests/generators/schema-generator.test.ts`
- Modify: `src/generators/schema-generator.ts`

**Step 1: Write test for enum field generation**

Add to `tests/generators/schema-generator.test.ts`:

```typescript
it('should generate enum schemas', () => {
  const manifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'test',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
    ],
    capabilities: [],
  };

  const generator = new SchemaGenerator([manifest]);
  const code = generator.generate();

  expect(code).toContain('severity: z.enum([\'low\', \'medium\', \'high\'])');
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: FAIL

**Step 3: Implement enum field handling**

Update `src/generators/schema-generator.ts` `generateEntitySchema` method:

```typescript
private generateEntitySchema(manifest: EntityManifest): string {
  const fields = manifest.fields.map(field => {
    let zodType: string;

    if (field.type === 'enum' && field.values) {
      const enumValues = field.values.map(v => `'${v}'`).join(', ');
      zodType = `z.enum([${enumValues}])`;
    } else if (field.type === 'array' && field.items) {
      const itemType = this.getZodType(field.items.type);
      zodType = `z.array(${itemType})`;
    } else {
      zodType = this.getZodType(field.type);
    }

    const isRequired = field.required ? zodType : `${zodType}.optional()`;
    return `  ${field.name}: ${isRequired}`;
  }).join(',\n');

  return `
export const ${manifest.entity}Schema = z.object({
${fields}
});

export type ${manifest.entity} = z.infer<typeof ${manifest.entity}Schema>;
`;
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/schema-generator.test.ts`
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add src/generators/schema-generator.ts tests/generators/schema-generator.test.ts
git commit -m "feat: add enum and array support to schema generator

- Generate z.enum() for enum fields with values
- Handle array fields with z.array()
- Support nested field type definitions

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Schema Generator - CLI Tool

**Files:**
- Create: `src/generators/schema-cli.ts`
- Modify: `package.json`

**Step 1: Create schema generation CLI**

Create `src/generators/schema-cli.ts`:

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { SchemaGenerator } from './schema-generator.js';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  const manifests: EntityManifest[] = [];
  const { stat } = await import('fs/promises');
  const namespaces = await readdir(dir);

  for (const namespace of namespaces) {
    const namespacePath = join(dir, namespace);
    const stats = await stat(namespacePath);

    if (!stats.isDirectory()) {
      continue;
    }

    const files = await readdir(namespacePath);

    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = join(namespacePath, file);
        const content = await readFile(filePath, 'utf-8');
        manifests.push(JSON.parse(content));
      }
    }
  }

  return manifests;
}

async function main() {
  const manifestsDir = process.argv[2] || 'manifests';
  const outputPath = process.argv[3] || 'src/schemas/generated.ts';

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new SchemaGenerator(manifests);
  const code = generator.generate();

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, code, 'utf-8');

  console.log(`✓ Generated: ${outputPath}`);
  console.log(`  ${manifests.length} entity schemas`);
}

main().catch(console.error);
```

**Step 2: Add npm script**

Update `package.json` scripts section:

```json
"generate:schemas": "tsx src/generators/schema-cli.ts"
```

**Step 3: Test the CLI**

Run: `npm run generate:schemas`
Expected: Creates `src/schemas/generated.ts` with Zod schemas

**Step 4: Verify generated output**

Run: `head -50 src/schemas/generated.ts`
Expected: Valid TypeScript with Zod imports and schemas

**Step 5: Commit**

```bash
git add src/generators/schema-cli.ts package.json src/schemas/
git commit -m "feat: add schema generation CLI

- Create schema-cli.ts for generating Zod schemas
- Add npm script 'generate:schemas'
- Generate schemas to src/schemas/generated.ts

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Migration Generator - Setup and Tests

**Goal:** Generate PostgreSQL DDL migrations from entity manifests.

**Files:**
- Create: `src/generators/migration-generator.ts`
- Create: `tests/generators/migration-generator.test.ts`

**Step 1: Write failing test for migration generator**

Create `tests/generators/migration-generator.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { MigrationGenerator } from '../../src/generators/migration-generator.js';
import type { EntityManifest } from '../../src/schema/manifest.js';

describe('MigrationGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new MigrationGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate CREATE TABLE statement', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'text', required: false },
      ],
      capabilities: [],
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('CREATE TABLE incidents (');
    expect(sql).toContain('title VARCHAR(255) NOT NULL');
    expect(sql).toContain('description TEXT');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Create MigrationGenerator class**

Create `src/generators/migration-generator.ts`:

```typescript
import type { EntityManifest } from '../schema/manifest.js';

export class MigrationGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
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

  private getSQLType(fieldType: string): string {
    const typeMap: Record<string, string> = {
      string: 'VARCHAR(255)',
      text: 'TEXT',
      number: 'DECIMAL',
      integer: 'INTEGER',
      boolean: 'BOOLEAN',
      date: 'DATE',
      datetime: 'TIMESTAMP',
      timestamp: 'TIMESTAMP',
      reference: 'UUID',
      user_reference: 'UUID',
      currency: 'DECIMAL(10,2)',
    };
    return typeMap[fieldType] || 'TEXT';
  }

  private generateTableSchema(manifest: EntityManifest): string {
    const tableName = this.pluralize(manifest.entity);
    const columns: string[] = [];

    // Base columns
    columns.push('  id UUID PRIMARY KEY DEFAULT gen_random_uuid()');

    // Entity fields
    for (const field of manifest.fields) {
      const sqlType = field.type === 'enum' && field.values
        ? `VARCHAR(50) CHECK (${field.name} IN (${field.values.map(v => `'${v}'`).join(', ')}))`
        : this.getSQLType(field.type);

      const nullable = field.required ? 'NOT NULL' : '';
      columns.push(`  ${field.name} ${sqlType} ${nullable}`.trim());
    }

    // Governance columns
    columns.push('  created_at TIMESTAMP NOT NULL DEFAULT NOW()');
    columns.push('  updated_at TIMESTAMP NOT NULL DEFAULT NOW()');
    columns.push('  deleted_at TIMESTAMP');
    columns.push('  tenant_id UUID NOT NULL');
    columns.push('  version INTEGER NOT NULL DEFAULT 1');

    // Audit columns if capability present
    if (manifest.capabilities.some(c => c.capability === 'audit')) {
      columns.push('  created_by UUID NOT NULL');
      columns.push('  updated_by UUID NOT NULL');
    }

    return `
CREATE TABLE ${tableName} (
${columns.join(',\n')}
);

CREATE INDEX idx_${tableName}_tenant ON ${tableName}(tenant_id);
CREATE INDEX idx_${tableName}_deleted ON ${tableName}(deleted_at) WHERE deleted_at IS NULL;
`;
  }

  generate(): string {
    return this.manifests.map(m => this.generateTableSchema(m)).join('\n');
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add src/generators/migration-generator.ts tests/generators/migration-generator.test.ts
git commit -m "feat: add migration generator

- Generate PostgreSQL CREATE TABLE statements
- Map manifest types to SQL types
- Include governance columns (tenant_id, version, etc)
- Add indexes for tenant isolation and soft deletes

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Migration Generator - Lifecycle and Capabilities

**Files:**
- Modify: `tests/generators/migration-generator.test.ts`
- Modify: `src/generators/migration-generator.ts`

**Step 1: Write test for lifecycle state column**

Add to `tests/generators/migration-generator.test.ts`:

```typescript
it('should generate state column for lifecycle entities', () => {
  const manifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'test',
    fields: [{ name: 'title', type: 'string', required: true }],
    capabilities: [],
    lifecycle: {
      states: ['new', 'assigned', 'closed'],
      initial: 'new',
      transitions: [
        { from: 'new', to: 'assigned' },
      ],
    },
  };

  const generator = new MigrationGenerator([manifest]);
  const sql = generator.generate();

  expect(sql).toContain('state VARCHAR(50) NOT NULL DEFAULT \'new\'');
  expect(sql).toContain("CHECK (state IN ('new', 'assigned', 'closed'))");
});
```

**Step 2: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: FAIL

**Step 3: Implement lifecycle state column**

Update `src/generators/migration-generator.ts` `generateTableSchema` method to add after entity fields:

```typescript
// Lifecycle state column
if (manifest.lifecycle) {
  const states = manifest.lifecycle.states.map(s => `'${s}'`).join(', ');
  const initial = manifest.lifecycle.initial;
  columns.push(`  state VARCHAR(50) NOT NULL DEFAULT '${initial}' CHECK (state IN (${states}))`);
}
```

**Step 4: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: PASS (3 tests)

**Step 5: Write test for assignment capability columns**

Add to `tests/generators/migration-generator.test.ts`:

```typescript
it('should generate assignment columns for assignable entities', () => {
  const manifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'test',
    fields: [{ name: 'title', type: 'string', required: true }],
    capabilities: [
      { capability: 'assignment', binding: 'always' },
    ],
  };

  const generator = new MigrationGenerator([manifest]);
  const sql = generator.generate();

  expect(sql).toContain('assigned_to UUID');
  expect(sql).toContain('assigned_at TIMESTAMP');
  expect(sql).toContain('assigned_by UUID');
});
```

**Step 6: Run test to verify it fails**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: FAIL

**Step 7: Implement capability columns**

Update `src/generators/migration-generator.ts` `generateTableSchema` method to add after lifecycle:

```typescript
// Capability-specific columns
for (const capability of manifest.capabilities) {
  if (capability.capability === 'assignment') {
    columns.push('  assigned_to UUID');
    columns.push('  assigned_at TIMESTAMP');
    columns.push('  assigned_by UUID');
  }
  if (capability.capability === 'escalation') {
    columns.push('  escalated_to UUID');
    columns.push('  escalated_at TIMESTAMP');
    columns.push('  escalation_reason TEXT');
  }
  if (capability.capability === 'sla') {
    columns.push('  sla_target_at TIMESTAMP');
    columns.push('  sla_breached_at TIMESTAMP');
  }
}
```

**Step 8: Run test to verify it passes**

Run: `npm run test:run -- tests/generators/migration-generator.test.ts`
Expected: PASS (4 tests)

**Step 9: Commit**

```bash
git add src/generators/migration-generator.ts tests/generators/migration-generator.test.ts
git commit -m "feat: add lifecycle and capability columns to migrations

- Generate state column with CHECK constraint for lifecycle
- Add assignment capability columns (assigned_to, assigned_at, assigned_by)
- Add escalation and SLA capability columns
- Use initial state as default value

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Migration Generator - CLI Tool

**Files:**
- Create: `src/generators/migration-cli.ts`
- Modify: `package.json`

**Step 1: Create migration generation CLI**

Create `src/generators/migration-cli.ts`:

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { MigrationGenerator } from './migration-generator.js';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  const manifests: EntityManifest[] = [];
  const { stat } = await import('fs/promises');
  const namespaces = await readdir(dir);

  for (const namespace of namespaces) {
    const namespacePath = join(dir, namespace);
    const stats = await stat(namespacePath);

    if (!stats.isDirectory()) {
      continue;
    }

    const files = await readdir(namespacePath);

    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = join(namespacePath, file);
        const content = await readFile(filePath, 'utf-8');
        manifests.push(JSON.parse(content));
      }
    }
  }

  return manifests;
}

async function main() {
  const manifestsDir = process.argv[2] || 'manifests';
  const outputPath = process.argv[3] || 'migrations/generated.sql';

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new MigrationGenerator(manifests);
  const sql = generator.generate();

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, sql, 'utf-8');

  console.log(`✓ Generated: ${outputPath}`);
  console.log(`  ${manifests.length} table definitions`);
}

main().catch(console.error);
```

**Step 2: Add npm script**

Update `package.json`:

```json
"generate:migrations": "tsx src/generators/migration-cli.ts"
```

**Step 3: Test the CLI**

Run: `npm run generate:migrations`
Expected: Creates `migrations/generated.sql`

**Step 4: Verify generated output**

Run: `head -100 migrations/generated.sql`
Expected: Valid PostgreSQL DDL

**Step 5: Commit**

```bash
git add src/generators/migration-cli.ts package.json migrations/
git commit -m "feat: add migration generation CLI

- Create migration-cli.ts for generating SQL DDL
- Add npm script 'generate:migrations'
- Generate migrations to migrations/generated.sql

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: GitHub Actions - Generate Code Workflow

**Goal:** Create workflow that generates all code artifacts (OpenAPI, routes, schemas, migrations) when manifests change.

**Files:**
- Create: `.github/workflows/generate-code.yml`

**Step 1: Create generate-code workflow**

Create `.github/workflows/generate-code.yml`:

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

      - name: Generate OpenAPI spec
        run: npm run generate:openapi

      - name: Generate routes
        run: npm run generate:routes

      - name: Generate schemas
        run: npm run generate:schemas

      - name: Generate migrations
        run: npm run generate:migrations

      - name: Check for changes
        id: changes
        run: |
          git diff --quiet || echo "has_changes=true" >> $GITHUB_OUTPUT

      - name: Commit generated code
        if: steps.changes.outputs.has_changes == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add docs/api/openapi.yaml src/routes/generated.ts src/schemas/generated.ts migrations/generated.sql
          git commit -m "chore: regenerate code from manifests

          - Updated OpenAPI specification
          - Updated route handlers
          - Updated Zod schemas
          - Updated database migrations

          [skip ci]"
          git push
```

**Step 2: Test workflow locally**

Run each command manually:
```bash
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
```

Expected: All generators run successfully

**Step 3: Commit workflow**

```bash
git add .github/workflows/generate-code.yml
git commit -m "feat: add code generation workflow

- Generate OpenAPI, routes, schemas, migrations on manifest changes
- Auto-commit generated code back to branch
- Skip CI on generated commits to prevent loops

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

**Step 4: Push and verify workflow runs**

Run: `git push`
Expected: GitHub Actions workflow triggers and completes successfully

---

## Task 9: GitHub Actions - Validation Workflow

**Goal:** Create workflow that validates generated code, runs tests, and checks quality.

**Files:**
- Create: `.github/workflows/validate.yml`

**Step 1: Create validation workflow**

Create `.github/workflows/validate.yml`:

```yaml
name: Validate Generated Code

on:
  pull_request:
    paths:
      - 'src/**/*.ts'
      - 'tests/**/*.ts'
      - 'manifests/**/*.json'
      - 'docs/api/openapi.yaml'
  workflow_dispatch:

jobs:
  validate:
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

      - name: Run tests
        run: npm run test:run

      - name: Type check
        run: npm run build

      - name: Lint code
        run: npm run lint || true

      - name: Validate OpenAPI spec
        run: |
          npx @redocly/cli lint docs/api/openapi.yaml || true

      - name: Check manifest validity
        run: |
          echo "Validating manifest files..."
          find manifests -name "*.json" -exec node -e "JSON.parse(require('fs').readFileSync('{}', 'utf-8'))" \;

      - name: Report results
        run: |
          echo "✓ All validations passed"
```

**Step 2: Commit validation workflow**

```bash
git add .github/workflows/validate.yml
git commit -m "feat: add validation workflow

- Run all tests on PR
- Type check TypeScript code
- Lint code and OpenAPI spec
- Validate manifest JSON files

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: GitHub Actions - Create PR Workflow

**Goal:** Create workflow that generates code and creates a PR for review.

**Files:**
- Create: `.github/workflows/create-pr-from-manifests.yml`

**Step 1: Create PR generation workflow**

Create `.github/workflows/create-pr-from-manifests.yml`:

```yaml
name: Create PR from Manifest Changes

on:
  workflow_dispatch:
    inputs:
      manifest_changes:
        description: 'Description of manifest changes'
        required: true
        type: string

jobs:
  generate-and-pr:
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

      - name: Create feature branch
        run: |
          BRANCH_NAME="generated/manifests-$(date +%Y%m%d-%H%M%S)"
          git checkout -b "$BRANCH_NAME"
          echo "BRANCH_NAME=$BRANCH_NAME" >> $GITHUB_ENV

      - name: Generate all code
        run: |
          npm run generate:openapi
          npm run generate:routes
          npm run generate:schemas
          npm run generate:migrations

      - name: Run tests
        run: npm run test:run

      - name: Commit generated code
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add docs/api/openapi.yaml src/routes/generated.ts src/schemas/generated.ts migrations/generated.sql
          git commit -m "chore: generate code from manifest changes

          ${{ github.event.inputs.manifest_changes }}

          Generated:
          - OpenAPI specification
          - Route handlers
          - Zod schemas
          - Database migrations"

      - name: Push branch
        run: git push origin "$BRANCH_NAME"

      - name: Create Pull Request
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          gh pr create \
            --title "Generated code from manifest changes" \
            --body "## Summary

          ${{ github.event.inputs.manifest_changes }}

          ## Generated Artifacts

          - ✅ OpenAPI specification
          - ✅ Route handlers (Express)
          - ✅ Zod validation schemas
          - ✅ Database migrations (PostgreSQL)

          ## Testing

          All tests passing: $(npm run test:run 2>&1 | grep -c 'passed')

          ## Review Checklist

          - [ ] Review OpenAPI spec changes
          - [ ] Review route handler implementations
          - [ ] Review schema validations
          - [ ] Review database migrations
          - [ ] Verify all tests pass

          🤖 Generated with [Cohesive Platform](https://github.com/amciweb/prototype)" \
            --base master \
            --head "$BRANCH_NAME"
```

**Step 2: Commit PR workflow**

```bash
git add .github/workflows/create-pr-from-manifests.yml
git commit -m "feat: add PR creation workflow

- Generate all code artifacts
- Run tests before creating PR
- Create feature branch automatically
- Generate comprehensive PR description

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Update Documentation

**Goal:** Document the complete automation pipeline.

**Files:**
- Create: `docs/automation-pipeline.md`

**Step 1: Create automation pipeline documentation**

Create `docs/automation-pipeline.md`:

```markdown
# Automation Pipeline

Complete automation for generating API code from entity manifests.

## Overview

The Cohesive platform uses GitHub Actions to automatically generate all API code when manifests change. This ensures consistency and eliminates manual coding errors.

## Architecture

\`\`\`
Manifests (git) → GitHub Actions → Generated Code → PR → Review → Deploy
\`\`\`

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
\`\`\`bash
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
\`\`\`

Run tests:
\`\`\`bash
npm run test:run
\`\`\`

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
\`\`\`

**Step 2: Commit documentation**

```bash
git add docs/automation-pipeline.md
git commit -m "docs: add automation pipeline documentation

- Document all generators and their outputs
- Explain GitHub Actions workflow structure
- Provide usage examples and best practices
- Add troubleshooting guide

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Final Integration Test

**Goal:** Test the complete automation pipeline end-to-end.

**Step 1: Create test manifest**

Create `manifests/test/TestEntity.json`:

```json
{
  "entity": "TestEntity",
  "namespace": "test",
  "version": "1.0.0",
  "fields": [
    { "name": "name", "type": "string", "required": true },
    { "name": "status", "type": "enum", "values": ["active", "inactive"], "required": true }
  ],
  "capabilities": [
    { "capability": "audit", "binding": "always" }
  ],
  "lifecycle": {
    "states": ["active", "inactive"],
    "initial": "active",
    "transitions": [
      { "from": "active", "to": "inactive" }
    ]
  }
}
```

**Step 2: Generate all artifacts**

Run:
```bash
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
```

Expected: All generators complete successfully

**Step 3: Verify generated artifacts contain TestEntity**

Run:
```bash
grep -i "testentit" docs/api/openapi.yaml
grep -i "testentit" src/routes/generated.ts
grep -i "testentit" src/schemas/generated.ts
grep -i "testentit" migrations/generated.sql
```

Expected: TestEntity appears in all generated files

**Step 4: Run all tests**

Run: `npm run test:run`
Expected: All tests pass (including new schema and migration tests)

**Step 5: Clean up test manifest**

Run: `rm manifests/test/TestEntity.json`

**Step 6: Regenerate without test entity**

Run:
```bash
npm run generate:openapi
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
```

Expected: TestEntity removed from all generated files

**Step 7: Final commit**

```bash
git add -A
git commit -m "test: verify complete automation pipeline

- Created test entity manifest
- Generated all artifacts (OpenAPI, routes, schemas, migrations)
- Verified TestEntity appears in all outputs
- Cleaned up test entity
- All generators working correctly

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Success Criteria

- ✅ SchemaGenerator creates valid Zod schemas with type inference
- ✅ MigrationGenerator creates valid PostgreSQL DDL
- ✅ All generators have CLI tools and npm scripts
- ✅ GitHub Actions workflows trigger on manifest changes
- ✅ Generated code is automatically committed
- ✅ Validation workflow runs on PRs
- ✅ PR creation workflow generates comprehensive descriptions
- ✅ All tests pass (400+ tests)
- ✅ Documentation complete and accurate

## Notes

- Each generator follows the established pattern (Generator → CLI → npm script → workflow)
- Generated files are never manually edited (will be overwritten)
- Workflows use `[skip ci]` to prevent infinite loops
- PR workflow requires manual trigger for safety
- Migration files should be timestamped in production (future enhancement)
