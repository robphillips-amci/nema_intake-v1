# Development Patterns Guide

> **For Developers:** Reusable patterns and best practices extracted from implementation plans.

**Last Updated:** 2026-01-27
**Source:** Analysis of implementation plans in `docs/plans/`

---

## Overview

This guide consolidates patterns, best practices, and architectural decisions from our implementation plans. Use this as a reference when building new generators, workflows, or features.

**Key Principle:** All development follows Test-Driven Development (TDD) with governance patterns enforced through code.

---

## Table of Contents

1. [Task Breakdown Patterns](#1-task-breakdown-patterns)
2. [Test-Driven Development Strategy](#2-test-driven-development-strategy)
3. [Commit Message Standards](#3-commit-message-standards)
4. [File Organization Patterns](#4-file-organization-patterns)
5. [Code Generation Architecture](#5-code-generation-architecture)
6. [Generator Architecture Patterns](#6-generator-architecture-patterns)
7. [Testing Strategies](#7-testing-strategies)
8. [GitHub Actions Workflow Patterns](#8-github-actions-workflow-patterns)
9. [Documentation Patterns](#9-documentation-patterns)
10. [Governance Patterns](#10-governance-patterns)
11. [Reusable Templates](#11-reusable-templates)
12. [Task Parallelization](#12-task-parallelization)
13. [Error Handling & Validation](#13-error-handling--validation)
14. [Complete Development Workflow](#14-complete-development-workflow)

---

## 1. Task Breakdown Patterns

### Standard Task Structure

Every task follows this 7-step pattern:

1. **Define Goal** - What should be accomplished
2. **List Files** - Which files to create/modify
3. **Write Failing Test** (TDD) - Test describes expected behavior
4. **Run Test** - Verify failure (confirms test infrastructure works)
5. **Implement Minimal Code** - Just enough to pass tests
6. **Run Test Again** - Verify success
7. **Commit** - Capture work with clear message

**Task Sizing:**
- Each task = 1-3 features or concepts
- Tasks are independent where possible (enables parallelization)
- Tasks build incrementally (small scope prevents errors)

**Example Task:**
```
Task 2: Schema Generator - Basic Structure
├─ Write test for basic Zod schema generation
├─ Run test (expect failure)
├─ Implement getZodType() mapping
├─ Implement generateEntitySchema()
├─ Run test (expect success)
└─ Commit with clear message
```

---

## 2. Test-Driven Development Strategy

### Three-Phase TDD Cycle

**Phase 1: Test First (RED)**
```typescript
// tests/generators/schema-generator.test.ts
describe('SchemaGenerator', () => {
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
});
```

**Phase 2: Minimal Implementation (GREEN)**
```typescript
// src/generation/generators/schema-generator.ts
export class SchemaGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): string {
    const imports = `import { z } from 'zod';\n`;
    const schemas = this.manifests.map(m => this.generateEntitySchema(m)).join('\n');
    return imports + schemas;
  }

  private generateEntitySchema(manifest: EntityManifest): string {
    const fields = manifest.fields.map(field => {
      const zodType = this.getZodType(field.type);
      const isRequired = field.required ? zodType : `${zodType}.optional()`;
      return `  ${field.name}: ${isRequired}`;
    }).join(',\n');

    return `export const ${manifest.entity}Schema = z.object({\n${fields}\n});`;
  }

  private getZodType(fieldType: string): string {
    const typeMap: Record<string, string> = {
      string: 'z.string()',
      number: 'z.number()',
      boolean: 'z.boolean()',
    };
    return typeMap[fieldType] || 'z.unknown()';
  }
}
```

**Phase 3: Verify & Refactor**
```bash
# Run test
npm run test:run -- tests/generators/schema-generator.test.ts

# Expected: PASS (test goes from RED to GREEN)
# Then: Refactor code while keeping tests passing
```

### Test Categories

**Unit Tests** - Test individual methods
```typescript
it('should map string type to z.string()', () => {
  const generator = new SchemaGenerator([]);
  expect(generator.getZodType('string')).toBe('z.string()');
});
```

**Feature Tests** - Test specific patterns
```typescript
it('should generate enum schemas', () => {
  const manifest = {
    entity: 'Incident',
    fields: [{ name: 'severity', type: 'enum', values: ['low', 'high'] }],
  };
  const code = generator.generate();
  expect(code).toContain('severity: z.enum([\'low\', \'high\'])');
});
```

**Integration Tests** - Test full pipeline
```typescript
it('should generate valid output for multiple manifests', async () => {
  const manifests = await loadAllManifests();
  const generator = new SchemaGenerator(manifests);
  const code = generator.generate();

  // Validate structure, compilation, etc.
});
```

---

## 3. Commit Message Standards

### Format

```
<type>: <subject line (50 chars max)>

<blank line>

<detailed explanation (wrap at 72 chars)>
- Specific implementation details
- Why changes were made
- Any gotchas or side effects

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
```

### Type Categories

| Type | Usage |
|------|-------|
| `feat:` | New feature/generator/pattern |
| `fix:` | Bug fix in existing code |
| `test:` | Test additions or improvements |
| `docs:` | Documentation updates |
| `chore:` | Generated code, workflow updates |
| `refactor:` | Code restructuring without behavior change |

### Example Commit Messages

**Feature Addition:**
```bash
git commit -m "feat: add CRUD pattern generation

- Generate list, create, read, update, delete endpoints
- Add common response schemas (BadRequest, NotFound)
- Add pagination parameters (page, limit, sort)
- Pluralize entity names for paths

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

**Generated Code:**
```bash
git commit -m "chore: regenerate code from manifests

- Updated OpenAPI specification
- Updated route handlers
- Updated Zod schemas
- Updated database migrations

[skip ci]"
```

**Task Completion:**
```bash
git commit -m "feat: add schema generator foundation

- Create SchemaGenerator class with manifest loading
- Add initial test for generator initialization

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## 4. File Organization Patterns

### Generator File Structure

```
src/generation/generators/
├── openapi-generator.ts       # Core generator class
├── cli.ts                      # OpenAPI CLI entry point
├── route-generator.ts          # Route generator class
├── route-cli.ts                # Route CLI entry point
├── schema-generator.ts         # Schema generator class
├── schema-cli.ts               # Schema CLI entry point
├── migration-generator.ts      # Migration generator class
└── migration-cli.ts            # Migration CLI entry point

tests/generators/
├── openapi-generator.test.ts
├── route-generator.test.ts
├── schema-generator.test.ts
└── migration-generator.test.ts
```

### Generated Output Structure

```
docs/api/
├── openapi.yaml               # OpenAPI specification
└── README.md                  # API documentation

src/routes/
└── generated.ts               # Express route handlers

src/schemas/
└── generated.ts               # Zod validation schemas

migrations/
└── generated.sql              # PostgreSQL DDL
```

### Manifest Organization

```
manifests/
├── emergency/                 # Namespace (application domain)
│   ├── Incident.json          # Entity manifest
│   ├── Location.json
│   ├── Responder.json
│   ├── Resource.json
│   ├── IncidentUpdate.json
│   ├── Team.json
│   ├── Document.json
│   └── DocumentVersion.json
└── another-app/
    └── ...
```

**Pattern:** Manifests grouped by namespace, one JSON file per entity, flat structure.

---

## 5. Code Generation Architecture

### Generator + CLI + npm Script + Workflow Pattern

All generators follow this four-layer architecture:

**Layer 1: Generator Class** - Core logic
```typescript
// src/generation/generators/schema-generator.ts
export class SchemaGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): string {
    // ... implementation
  }
}
```

**Layer 2: CLI Tool** - Entry point
```typescript
// src/generation/generators/schema-cli.ts
#!/usr/bin/env node
async function main() {
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  const generator = new SchemaGenerator(manifests);
  const output = generator.generate();
  await writeFile(outputPath, output);
}
main().catch(console.error);
```

**Layer 3: npm Script** - Command shortcut
```json
{
  "scripts": {
    "generate:schemas": "tsx src/generation/generators/schema-cli.ts"
  }
}
```

**Layer 4: GitHub Actions** - CI/CD automation
```yaml
jobs:
  generate:
    steps:
      - run: npm ci
      - run: npm run generate:schemas
```

**Benefits:**
- Consistent interface across generators
- Runnable both locally and in CI/CD
- Easy to test each step independently
- Clear separation of concerns

---

## 6. Generator Architecture Patterns

### Standard Generator Class Structure

```typescript
export class XxxGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  // Public interface - single method
  generate(): OutputType {
    const results: OutputType[] = [];

    for (const manifest of this.manifests) {
      results.push(this.generateForEntity(manifest));
    }

    return this.combine(results);
  }

  // Private helpers
  private generateForEntity(manifest: EntityManifest): OutputType {
    // ... implementation
  }

  private helperMethod(): any {
    // ... implementation
  }
}
```

### Pattern Engine Approach

Apply governance patterns systematically:

```typescript
class OpenAPIGenerator {
  generate(): OpenAPISpec {
    const paths = {};

    for (const manifest of this.manifests) {
      // Apply patterns to each entity
      Object.assign(paths,
        this.generateCRUDPaths(manifest),       // 5 endpoints
        this.generateLifecyclePaths(manifest),  // N transitions
        this.generateCapabilityPaths(manifest)  // M capabilities
      );
    }

    return { openapi: '3.1.0', paths, ... };
  }

  private generateCRUDPaths(manifest: EntityManifest) {
    // List, Create, Read, Update, Delete
  }

  private generateLifecyclePaths(manifest: EntityManifest) {
    // POST /{entity}/{id}/transitions/{action}
  }

  private generateCapabilityPaths(manifest: EntityManifest) {
    // Audit, Assignment, Escalation, Approval, SLA
  }
}
```

### Type Mapping Pattern

Each generator maps manifest types to output types:

```typescript
// OpenAPI Generator
private mapFieldType(field: FieldDefinition): any {
  return {
    string: { type: 'string' },
    number: { type: 'number' },
    enum: { type: 'string', enum: field.values },
    reference: { type: 'string', format: 'uuid' },
  }[field.type];
}

// Schema Generator
private getZodType(fieldType: string): string {
  return {
    string: 'z.string()',
    number: 'z.number()',
    enum: `z.enum([${field.values.map(v => `'${v}'`).join(', ')}])`,
    reference: 'z.string().uuid()',
  }[fieldType];
}

// Migration Generator
private getSQLType(fieldType: string): string {
  return {
    string: 'VARCHAR(255)',
    number: 'DECIMAL',
    enum: `VARCHAR(50) CHECK (${field.name} IN (...))`,
    reference: 'UUID',
  }[fieldType];
}
```

**Benefit:** Single source (manifest) produces multiple consistent outputs.

---

## 7. Testing Strategies

### Test Progression Pattern

**Start Simple:**
```typescript
it('should initialize with empty manifests', () => {
  const generator = new SchemaGenerator([]);
  expect(generator).toBeDefined();
});
```

**Add Basic Structure:**
```typescript
it('should generate imports', () => {
  const generator = new SchemaGenerator([]);
  const code = generator.generate();
  expect(code).toContain('import { z } from \'zod\'');
});
```

**Test Core Features:**
```typescript
it('should generate entity schema', () => {
  const manifest = { entity: 'Incident', fields: [...] };
  const generator = new SchemaGenerator([manifest]);
  const code = generator.generate();
  expect(code).toContain('export const IncidentSchema = z.object({');
});
```

**Test Edge Cases:**
```typescript
it('should handle optional fields', () => { ... });
it('should handle enum types', () => { ... });
it('should handle array types', () => { ... });
```

### Test Organization

```typescript
describe('SchemaGenerator', () => {
  describe('Initialization', () => {
    it('should initialize with empty array', () => { ... });
    it('should accept multiple manifests', () => { ... });
  });

  describe('Basic Generation', () => {
    it('should generate imports', () => { ... });
    it('should generate entity schema', () => { ... });
  });

  describe('Field Types', () => {
    it('should map string types', () => { ... });
    it('should map enum types', () => { ... });
    it('should map reference types', () => { ... });
  });

  describe('Capabilities', () => {
    it('should include audit fields', () => { ... });
    it('should include assignment fields', () => { ... });
  });
});
```

---

## 8. GitHub Actions Workflow Patterns

### Workflow Trigger Patterns

**Pattern 1: Path-Based (Auto-generate on manifest changes)**
```yaml
on:
  push:
    paths:
      - 'manifests/**/*.json'
  workflow_dispatch:
```

**Pattern 2: PR-Based (Validate on pull request)**
```yaml
on:
  pull_request:
    paths:
      - 'src/**/*.ts'
      - 'tests/**/*.ts'
      - 'manifests/**/*.json'
```

**Pattern 3: Manual (Controlled actions)**
```yaml
on:
  workflow_dispatch:
    inputs:
      description:
        description: 'What changed?'
        required: true
        type: string
```

### Change Detection Pattern

```yaml
- name: Generate all code
  run: |
    npm run generate:openapi
    npm run generate:routes
    npm run generate:schemas
    npm run generate:migrations

- name: Check for changes
  id: changes
  run: |
    git diff --quiet || echo "has_changes=true" >> $GITHUB_OUTPUT

- name: Commit if changed
  if: steps.changes.outputs.has_changes == 'true'
  run: |
    git config user.name "github-actions[bot]"
    git config user.email "github-actions[bot]@users.noreply.github.com"
    git add docs/api/openapi.yaml src/routes/generated.ts src/schemas/generated.ts migrations/generated.sql
    git commit -m "chore: regenerate code from manifests [skip ci]"
    git push
```

### Prevent Infinite Loops

```yaml
# Option 1: Skip CI in commit message
git commit -m "chore: regenerate [skip ci]"

# Option 2: Path filters
on:
  push:
    paths:
      - 'manifests/**/*.json'
    paths-ignore:
      - 'docs/api/openapi.yaml'
      - 'src/routes/generated.ts'
```

---

## 9. Documentation Patterns

### Three Documentation Phases

**Phase 1: Design Document**
- Architecture overview
- Pattern definitions
- Concrete examples with request/response
- Edge cases and special behaviors
- Future direction

**Phase 2: Implementation Plan**
- Task-by-task instructions
- Exact file paths
- Test-first approach with code
- Clear success criteria

**Phase 3: Usage Guide**
- How generators work
- Local and CI/CD usage
- Troubleshooting
- Best practices

### Documentation Structure

```markdown
# Title

## Overview
- What it is
- Why it matters

## Architecture
- How it's organized
- Key concepts
- Reusable patterns

## Implementation
- Each task with:
  - Goal
  - Files
  - Steps
  - Code examples
  - Commit messages

## Usage
- Local usage
- CI/CD integration
- Examples

## Troubleshooting
- Common issues
- Debug steps
- Best practices
```

---

## 10. Governance Patterns

### Manifests as Source of Truth

```
manifests/{namespace}/{entity}.json  (source of truth)
    ↓
    ├─→ OpenAPI Spec
    ├─→ Route Handlers
    ├─→ Zod Schemas
    └─→ Database Migrations
```

**Key Principles:**
- Manifests live in git
- Database is derived state
- All code generated from manifests
- Regenerate on manifest changes

### Separation: Generated vs. Custom Code

```
/apps/{app}/
├── /generated/       # Platform-generated (NEVER manually edit)
│   ├── routes/
│   ├── schemas/
│   ├── migrations/
│   └── tests/
├── /custom/          # Human-written extensions
│   ├── hooks/
│   ├── validators/
│   └── policies/
└── /runtime/         # Composition layer
```

**Regeneration Strategy:**
1. Delete entire `/generated/` directory
2. Regenerate from manifests
3. Custom code untouched
4. Zero merge conflicts

---

## 11. Reusable Templates

### Generator Class Template

```typescript
// src/generation/generators/xxx-generator.ts
import type { EntityManifest } from '../schema/manifest.js';

export class XxxGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): OutputType {
    const results: OutputType[] = [];

    for (const manifest of this.manifests) {
      results.push(this.generateForEntity(manifest));
    }

    return this.combine(results);
  }

  private generateForEntity(manifest: EntityManifest): OutputType {
    // ... implementation
  }

  private helperMethod(): any {
    // ... implementation
  }
}
```

### CLI Template

```typescript
// src/generation/generators/xxx-cli.ts
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { XxxGenerator } from './xxx-generator.js';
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
  const outputPath = process.argv[3] || 'output/generated';

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new XxxGenerator(manifests);
  const output = generator.generate();

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, output);

  console.log(`✓ Generated: ${outputPath}`);
}

main().catch(console.error);
```

### Workflow Template

```yaml
name: Generate XXX

on:
  push:
    paths:
      - 'manifests/**/*.json'
  workflow_dispatch:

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
      - run: npm run generate:xxx

      - name: Check for changes
        id: changes
        run: |
          git diff --quiet || echo "has_changes=true" >> $GITHUB_OUTPUT

      - name: Commit and push
        if: steps.changes.outputs.has_changes == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add output/generated
          git commit -m "chore: regenerate XXX [skip ci]"
          git push
```

---

## 12. Task Parallelization

### When Tasks Can Run in Parallel

**Safe to parallelize:**
- Independent generators (OpenAPI, Routes, Schemas, Migrations)
- Different output files
- Same input (manifests)
- No shared state

**NOT safe to parallelize:**
- Tasks editing same file
- Task B depends on Task A's output
- Tasks with shared state

### Task Dependency Graph

```
Manifests (source)
    ↓
    ├─→ OpenAPI Generator → docs/api/openapi.yaml
    ├─→ Route Generator → src/routes/generated.ts
    ├─→ Schema Generator → src/schemas/generated.ts
    └─→ Migration Generator → migrations/generated.sql

All generators can run in parallel (no dependencies)
```

---

## 13. Error Handling & Validation

### Validation Points

**1. Manifest Loading**
- JSON parsing validation
- Schema validation
- Required fields check

**2. Generator Input**
- Manifests loaded successfully
- No duplicate entity names
- Field types supported

**3. Output Generation**
- Generated syntax valid
- Type checking passes
- Linting clean

**4. Output Verification**
- Schema validation
- SQL syntax check
- Compare to expectations

### Clear Error Messages

```bash
# ✅ Good
✓ Generated: docs/api/openapi.yaml
  75 paths
  12 schemas

# ✅ Good
❌ Manifest validation failed: Incident.json
   Missing required field: "lifecycle"
   Location: manifests/emergency/Incident.json

# ❌ Bad
Error
Failed
```

---

## 14. Complete Development Workflow

### Five-Phase Development Cycle

**Phase 1: Design**
1. Write architecture design document
2. Define patterns explicitly
3. Get feedback on approach

**Phase 2: Planning**
1. Create implementation plan
2. Break down into tasks (1-3 features each)
3. Specify files and steps for each task

**Phase 3: Development** (per task)
1. Write failing test (RED)
2. Run test to verify failure
3. Implement minimal code (GREEN)
4. Run test to verify success
5. Refactor while keeping tests passing
6. Commit with clear message

**Phase 4: Integration**
1. Test all generators together
2. Verify GitHub Actions workflows
3. Run complete pipeline

**Phase 5: Documentation**
1. Update architecture docs
2. Add usage examples
3. Create troubleshooting guide

### Key Metrics (from existing plans)

- **4 generators** - OpenAPI, Routes, Schemas, Migrations
- **3 workflows** - Generate, Validate, Create PR
- **~75 endpoints** - Generated for 7 entities
- **5 capability patterns** - Audit, Assignment, Escalation, Approval, SLA
- **400+ tests passing** - Complete test coverage

---

## Summary

These patterns provide a foundation for building AI-native platforms where:

1. **Separation of Concerns** - Each generator has single responsibility
2. **Reusable Patterns** - Governance patterns codified once, applied everywhere
3. **Consistent Tooling** - Generator → CLI → npm → GitHub Actions
4. **Thorough Testing** - TDD approach with clear progression
5. **Clear Documentation** - Design → Plan → Implementation → Usage
6. **Git as Source of Truth** - Manifests in git, everything derived
7. **Composable Architecture** - Patterns mix and match across entities

**Governance is enforced through code, not assumptions.**

---

## Related Documentation

- [Workflow Development Guide](./workflow-development-guide.md) - GitHub Actions best practices
- [Automation Pipeline](./plans/2026-01-27-openapi-governance-patterns-design.md) - Full pipeline architecture
- [Implementation Plans](./plans/) - Detailed task-by-task plans
- [CLAUDE.md](../CLAUDE.md) - AI assistant governance rules

---

**Last Updated:** 2026-01-27
**Version:** 1.0.0
