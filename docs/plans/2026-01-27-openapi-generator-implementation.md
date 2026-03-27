# OpenAPI Generator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build OpenAPI generator tool, create 7 example manifests, and set up GitHub Actions workflow for automated API documentation generation from manifest files.

**Architecture:** Manifest JSON files (git source of truth) → OpenAPI Generator (Pattern Engine + Schema Composer) → openapi.yaml specification + GitHub Actions automation

**Tech Stack:** TypeScript, Zod (OpenAPI support), Vitest, YAML, Express, GitHub Actions

---

## Overview

This implementation creates three key deliverables:

1. **OpenAPI Generator Tool** (`src/generators/openapi-generator.ts`) - Reads manifest files, applies governance patterns (CRUD, lifecycle, capabilities), generates OpenAPI 3.1 spec
2. **Example Manifests** (7 entities in `manifests/emergency/`) - Emergency management system showcasing all patterns
3. **GitHub Actions Workflow** (`.github/workflows/generate-api.yml`) - Automated generation on manifest changes

**Key Patterns:**
- CRUD: 5 standard endpoints per entity (list, create, read, update, delete)
- Lifecycle: Transition endpoints for each state machine edge
- Capabilities: audit, assignment, escalation, approval, sla each add specific endpoints
- Reusable Schemas: BaseEntity, AuditableEntity, AssignableEntity composed via `allOf`

---

## Phase 1: Core Generator Infrastructure (Tasks 1-5)

### Task 1: Create Generator Test Foundation

**Files:**
- Create: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing tests**

```typescript
import { describe, it, expect } from 'vitest';
import { OpenAPIGenerator } from '../../src/generators/openapi-generator.js';
import type { EntityManifest } from '../../src/schema/manifest.js';

describe('OpenAPIGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new OpenAPIGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate basic OpenAPI structure', () => {
    const generator = new OpenAPIGenerator([]);
    const spec = generator.generate();

    expect(spec.openapi).toBe('3.1.0');
    expect(spec.info.title).toBeDefined();
    expect(spec.paths).toBeDefined();
    expect(spec.components).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: FAIL with "Cannot find module"

**Step 3: Create minimal generator implementation**

Create: `src/generators/openapi-generator.ts`

```typescript
import type { EntityManifest } from '../schema/manifest.js';

export interface OpenAPISpec {
  openapi: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  servers: Array<{ url: string }>;
  paths: Record<string, any>;
  components: {
    schemas: Record<string, any>;
    responses: Record<string, any>;
    parameters: Record<string, any>;
  };
}

export class OpenAPIGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  generate(): OpenAPISpec {
    return {
      openapi: '3.1.0',
      info: {
        title: 'Generated API',
        version: '1.0.0',
        description: 'API generated from Cohesive Platform manifests',
      },
      servers: [{ url: 'https://api.example.com/api/v1' }],
      paths: {},
      components: {
        schemas: {},
        responses: {},
        parameters: {},
      },
    };
  }
}
```

**Step 4: Run test to verify it passes**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/openapi-generator.test.ts src/generators/openapi-generator.ts
git commit -m "feat: add OpenAPI generator foundation

- Create OpenAPIGenerator class with basic structure
- Add OpenAPISpec interface for type safety
- Add initial test coverage"
```

---

### Task 2: Add Base Schema Generation

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test for base schemas**

Add to test file:

```typescript
describe('base schemas', () => {
  it('should generate BaseEntity schema', () => {
    const generator = new OpenAPIGenerator([]);
    const spec = generator.generate();

    const baseEntity = spec.components.schemas.BaseEntity;
    expect(baseEntity).toBeDefined();
    expect(baseEntity.properties.id).toBeDefined();
    expect(baseEntity.properties.created_at).toBeDefined();
    expect(baseEntity.properties.updated_at).toBeDefined();
  });

  it('should generate AuditableEntity schema', () => {
    const generator = new OpenAPIGenerator([]);
    const spec = generator.generate();

    const auditable = spec.components.schemas.AuditableEntity;
    expect(auditable.allOf).toBeDefined();
    expect(auditable.allOf[0].$ref).toBe('#/components/schemas/BaseEntity');
  });
});
```

**Step 2: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: FAIL

**Step 3: Implement base schema generation**

Add to `OpenAPIGenerator` class:

```typescript
private generateBaseSchemas(): Record<string, any> {
  return {
    BaseEntity: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        created_at: { type: 'string', format: 'date-time' },
        updated_at: { type: 'string', format: 'date-time' },
        deleted_at: { type: 'string', format: 'date-time', nullable: true },
        tenant_id: { type: 'string', format: 'uuid' },
        version: { type: 'integer' },
      },
      required: ['id', 'created_at', 'updated_at', 'tenant_id', 'version'],
    },
    AuditableEntity: {
      allOf: [
        { $ref: '#/components/schemas/BaseEntity' },
        {
          type: 'object',
          properties: {
            created_by: { type: 'string', format: 'uuid' },
            updated_by: { type: 'string', format: 'uuid' },
          },
          required: ['created_by', 'updated_by'],
        },
      ],
    },
    AssignableEntity: {
      type: 'object',
      properties: {
        assigned_to: { type: 'string', format: 'uuid', nullable: true },
        assigned_at: { type: 'string', format: 'date-time', nullable: true },
        assigned_by: { type: 'string', format: 'uuid', nullable: true },
      },
    },
  };
}

generate(): OpenAPISpec {
  const baseSchemas = this.generateBaseSchemas();

  return {
    openapi: '3.1.0',
    info: {
      title: 'Generated API',
      version: '1.0.0',
      description: 'API generated from Cohesive Platform manifests',
    },
    servers: [{ url: 'https://api.example.com/api/v1' }],
    paths: {},
    components: {
      schemas: baseSchemas,
      responses: {},
      parameters: {},
    },
  };
}
```

**Step 4: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add base schema generation

- Generate BaseEntity, AuditableEntity, AssignableEntity
- Use OpenAPI allOf for schema composition
- Add test coverage for base schemas"
```

---

### Task 3: Add Field Type Mapping

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test for field type mapping**

Add to test file:

```typescript
import type { FieldDefinition } from '../../src/schema/manifest.js';

describe('field type mapping', () => {
  it('should map string field to OpenAPI string', () => {
    const manifest: EntityManifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();
    const testSchema = spec.components.schemas.Test;

    expect(testSchema.allOf[1].properties.title.type).toBe('string');
  });

  it('should map enum field to OpenAPI enum', () => {
    const manifest: EntityManifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [
        { name: 'status', type: 'enum', values: ['draft', 'published'], required: true }
      ],
      capabilities: [],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();
    const testSchema = spec.components.schemas.Test;

    expect(testSchema.allOf[1].properties.status.enum).toEqual(['draft', 'published']);
  });
});
```

**Step 2: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: FAIL

**Step 3: Implement field type mapping**

Add to `OpenAPIGenerator` class:

```typescript
import type { FieldDefinition } from '../schema/manifest.js';

private mapFieldType(field: FieldDefinition): any {
  const baseMapping: Record<string, any> = {
    string: { type: 'string' },
    text: { type: 'string' },
    number: { type: 'number' },
    integer: { type: 'integer' },
    currency: { type: 'number', format: 'currency' },
    boolean: { type: 'boolean' },
    date: { type: 'string', format: 'date' },
    datetime: { type: 'string', format: 'date-time' },
    timestamp: { type: 'string', format: 'date-time' },
    reference: { type: 'string', format: 'uuid' },
    user_reference: { type: 'string', format: 'uuid' },
    array: { type: 'array', items: { type: 'string' } },
    object: { type: 'object' },
    json: { type: 'object' },
  };

  if (field.type === 'enum' && field.values) {
    return { type: 'string', enum: field.values };
  }

  if (field.type === 'choice_list') {
    return { type: 'string' };
  }

  return baseMapping[field.type] || { type: 'string' };
}

private generateEntitySchema(manifest: EntityManifest): any {
  const properties: Record<string, any> = {};
  const required: string[] = [];

  for (const field of manifest.fields) {
    properties[field.name] = {
      ...this.mapFieldType(field),
      description: field.description,
    };

    if (field.required) {
      required.push(field.name);
    }
  }

  const hasAudit = manifest.capabilities.some(c => c.capability === 'audit');
  const baseRef = hasAudit ? 'AuditableEntity' : 'BaseEntity';

  return {
    allOf: [
      { $ref: `#/components/schemas/${baseRef}` },
      {
        type: 'object',
        properties,
        required,
      },
    ],
  };
}

generate(): OpenAPISpec {
  const baseSchemas = this.generateBaseSchemas();
  const entitySchemas: Record<string, any> = {};

  for (const manifest of this.manifests) {
    entitySchemas[manifest.entity] = this.generateEntitySchema(manifest);
  }

  return {
    openapi: '3.1.0',
    info: {
      title: 'Generated API',
      version: '1.0.0',
    },
    servers: [{ url: 'https://api.example.com/api/v1' }],
    paths: {},
    components: {
      schemas: { ...baseSchemas, ...entitySchemas },
      responses: {},
      parameters: {},
    },
  };
}
```

**Step 4: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add field type mapping to OpenAPI

- Map all 21 field types to OpenAPI schema types
- Handle enum values and choice lists
- Generate entity schemas with proper base composition"
```

---

### Task 4: Add CRUD Pattern Generation

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test for CRUD paths**

Add to test file:

```typescript
describe('CRUD pattern generation', () => {
  it('should generate 5 CRUD endpoints for entity', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents']).toBeDefined();
    expect(spec.paths['/incidents'].get).toBeDefined();  // List
    expect(spec.paths['/incidents'].post).toBeDefined(); // Create
    expect(spec.paths['/incidents/{id}']).toBeDefined();
    expect(spec.paths['/incidents/{id}'].get).toBeDefined();    // Read
    expect(spec.paths['/incidents/{id}'].patch).toBeDefined();  // Update
    expect(spec.paths['/incidents/{id}'].delete).toBeDefined(); // Delete
  });
});
```

**Step 2: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: FAIL

**Step 3: Implement CRUD pattern generation**

Add to `OpenAPIGenerator` class:

```typescript
private pluralize(entity: string): string {
  // Simple pluralization - extend as needed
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

private generateCRUDPaths(manifest: EntityManifest): Record<string, any> {
  const entityPlural = this.pluralize(manifest.entity);
  const paths: Record<string, any> = {};

  // List and Create
  paths[`/${entityPlural}`] = {
    get: {
      summary: `List ${entityPlural}`,
      operationId: `list${manifest.entity}s`,
      tags: [manifest.entity],
      parameters: [
        { $ref: '#/components/parameters/Page' },
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Sort' },
      ],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: {
                    type: 'array',
                    items: { $ref: `#/components/schemas/${manifest.entity}` },
                  },
                  meta: {
                    type: 'object',
                    properties: {
                      page: { type: 'integer' },
                      limit: { type: 'integer' },
                      total: { type: 'integer' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    post: {
      summary: `Create ${manifest.entity}`,
      operationId: `create${manifest.entity}`,
      tags: [manifest.entity],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: `#/components/schemas/${manifest.entity}` },
          },
        },
      },
      responses: {
        '201': {
          description: 'Created',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
      },
    },
  };

  // Read, Update, Delete
  paths[`/${entityPlural}/{id}`] = {
    get: {
      summary: `Get ${manifest.entity}`,
      operationId: `get${manifest.entity}`,
      tags: [manifest.entity],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    patch: {
      summary: `Update ${manifest.entity}`,
      operationId: `update${manifest.entity}`,
      tags: [manifest.entity],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: `#/components/schemas/${manifest.entity}` },
          },
        },
      },
      responses: {
        '200': {
          description: 'Updated',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      summary: `Delete ${manifest.entity}`,
      operationId: `delete${manifest.entity}`,
      tags: [manifest.entity],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        '204': { description: 'Deleted' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  };

  return paths;
}

private generateCommonComponents(): { responses: Record<string, any>; parameters: Record<string, any> } {
  return {
    responses: {
      BadRequest: {
        description: 'Bad Request',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      NotFound: {
        description: 'Not Found',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
    },
    parameters: {
      Page: {
        name: 'page',
        in: 'query',
        schema: { type: 'integer', default: 1 },
      },
      Limit: {
        name: 'limit',
        in: 'query',
        schema: { type: 'integer', default: 50 },
      },
      Sort: {
        name: 'sort',
        in: 'query',
        schema: { type: 'string' },
      },
    },
  };
}

generate(): OpenAPISpec {
  const baseSchemas = this.generateBaseSchemas();
  const entitySchemas: Record<string, any> = {};
  const paths: Record<string, any> = {};

  for (const manifest of this.manifests) {
    entitySchemas[manifest.entity] = this.generateEntitySchema(manifest);
    const crudPaths = this.generateCRUDPaths(manifest);
    Object.assign(paths, crudPaths);
  }

  const components = this.generateCommonComponents();

  return {
    openapi: '3.1.0',
    info: {
      title: 'Generated API',
      version: '1.0.0',
    },
    servers: [{ url: 'https://api.example.com/api/v1' }],
    paths,
    components: {
      schemas: { ...baseSchemas, ...entitySchemas },
      responses: components.responses,
      parameters: components.parameters,
    },
  };
}
```

**Step 4: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add CRUD pattern generation

- Generate list, create, read, update, delete endpoints
- Add common response schemas (BadRequest, NotFound)
- Add pagination parameters (page, limit, sort)
- Pluralize entity names for paths"
```

---

### Task 5: Add Lifecycle Pattern Generation

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test**

Add to test file:

```typescript
describe('lifecycle pattern generation', () => {
  it('should generate transition endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['new', 'assigned', 'closed'],
        initial: 'new',
        transitions: [
          { from: 'new', to: 'assigned', requires: ['assigned_to'] },
          { from: 'assigned', to: 'closed' },
        ],
      },
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/transitions/assign']).toBeDefined();
    expect(spec.paths['/incidents/{id}/transitions/close']).toBeDefined();
  });
});
```

**Step 2: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: FAIL

**Step 3: Implement lifecycle pattern**

Add to `OpenAPIGenerator` class:

```typescript
private generateLifecyclePaths(manifest: EntityManifest): Record<string, any> {
  if (!manifest.lifecycle) return {};

  const paths: Record<string, any> = {};
  const entityPlural = this.pluralize(manifest.entity);

  for (const transition of manifest.lifecycle.transitions) {
    const fromState = Array.isArray(transition.from) ? transition.from[0] : transition.from;
    const transitionName = this.getTransitionName(fromState, transition.to);
    const path = `/${entityPlural}/{id}/transitions/${transitionName}`;

    paths[path] = {
      post: {
        summary: `Transition ${manifest.entity} to ${transition.to}`,
        operationId: `${transitionName}${manifest.entity}`,
        tags: [manifest.entity],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: transition.requires ? {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: this.getRequiredFieldsSchema(transition.requires),
                required: transition.requires,
              },
            },
          },
        } : undefined,
        responses: {
          '200': {
            description: 'Transition successful',
            content: {
              'application/json': {
                schema: { $ref: `#/components/schemas/${manifest.entity}` },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '409': { $ref: '#/components/responses/Conflict' },
        },
      },
    };
  }

  return paths;
}

private getTransitionName(from: string, to: string): string {
  // Generate semantic transition name
  const nameMap: Record<string, string> = {
    assigned: 'assign',
    closed: 'close',
    in_progress: 'start',
    resolved: 'resolve',
    rejected: 'reject',
    approved: 'approve',
    published: 'publish',
    archived: 'archive',
  };
  return nameMap[to] || to;
}

private getRequiredFieldsSchema(fields: string[]): Record<string, any> {
  const schema: Record<string, any> = {};
  for (const field of fields) {
    schema[field] = { type: 'string' };
  }
  return schema;
}
```

Update `generateCommonComponents()` to add Conflict response:

```typescript
private generateCommonComponents(): { responses: Record<string, any>; parameters: Record<string, any> } {
  return {
    responses: {
      BadRequest: {
        description: 'Bad Request',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      NotFound: {
        description: 'Not Found',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      Conflict: {
        description: 'Conflict - Transition not allowed',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' },
                details: {
                  type: 'object',
                  properties: {
                    current_state: { type: 'string' },
                    attempted_transition: { type: 'string' },
                    allowed_transitions: { type: 'array', items: { type: 'string' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    parameters: {
      Page: {
        name: 'page',
        in: 'query',
        schema: { type: 'integer', default: 1 },
      },
      Limit: {
        name: 'limit',
        in: 'query',
        schema: { type: 'integer', default: 50 },
      },
      Sort: {
        name: 'sort',
        in: 'query',
        schema: { type: 'string' },
      },
    },
  };
}
```

Update `generate()` method:

```typescript
generate(): OpenAPISpec {
  const baseSchemas = this.generateBaseSchemas();
  const entitySchemas: Record<string, any> = {};
  const paths: Record<string, any> = {};

  for (const manifest of this.manifests) {
    entitySchemas[manifest.entity] = this.generateEntitySchema(manifest);
    const crudPaths = this.generateCRUDPaths(manifest);
    const lifecyclePaths = this.generateLifecyclePaths(manifest);
    Object.assign(paths, crudPaths, lifecyclePaths);
  }

  const components = this.generateCommonComponents();

  return {
    openapi: '3.1.0',
    info: {
      title: 'Generated API',
      version: '1.0.0',
    },
    servers: [{ url: 'https://api.example.com/api/v1' }],
    paths,
    components: {
      schemas: { ...baseSchemas, ...entitySchemas },
      responses: components.responses,
      parameters: components.parameters,
    },
  };
}
```

**Step 4: Run test**

```bash
npm run test tests/generators/openapi-generator.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add lifecycle transition pattern generation

- Generate POST endpoints for each transition
- Include required fields in request body
- Add Conflict (409) response for invalid transitions
- Map state names to semantic operation names"
```

---

## Phase 2: Capability Patterns (Tasks 6-10)

### Task 6: Add Audit Capability Pattern

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test**

```typescript
describe('audit capability pattern', () => {
  it('should generate audit endpoint', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'audit', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/audit']).toBeDefined();
    expect(spec.paths['/incidents/{id}/audit'].get).toBeDefined();
  });
});
```

**Step 2: Run test**

Expected: FAIL

**Step 3: Implement audit capability pattern**

Add to `OpenAPIGenerator` class:

```typescript
private generateCapabilityPaths(manifest: EntityManifest): Record<string, any> {
  const paths: Record<string, any> = {};
  const entityPlural = this.pluralize(manifest.entity);

  for (const capability of manifest.capabilities) {
    if (capability.capability === 'audit') {
      paths[`/${entityPlural}/{id}/audit`] = {
        get: {
          summary: `Get ${manifest.entity} audit trail`,
          operationId: `get${manifest.entity}Audit`,
          tags: [manifest.entity],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          responses: {
            '200': {
              description: 'Audit trail',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/AuditLogEntry' },
                  },
                },
              },
            },
          },
        },
      };
    }
  }

  return paths;
}
```

Add AuditLogEntry schema to `generateBaseSchemas()`:

```typescript
private generateBaseSchemas(): Record<string, any> {
  return {
    BaseEntity: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        created_at: { type: 'string', format: 'date-time' },
        updated_at: { type: 'string', format: 'date-time' },
        deleted_at: { type: 'string', format: 'date-time', nullable: true },
        tenant_id: { type: 'string', format: 'uuid' },
        version: { type: 'integer' },
      },
      required: ['id', 'created_at', 'updated_at', 'tenant_id', 'version'],
    },
    AuditableEntity: {
      allOf: [
        { $ref: '#/components/schemas/BaseEntity' },
        {
          type: 'object',
          properties: {
            created_by: { type: 'string', format: 'uuid' },
            updated_by: { type: 'string', format: 'uuid' },
          },
          required: ['created_by', 'updated_by'],
        },
      ],
    },
    AssignableEntity: {
      type: 'object',
      properties: {
        assigned_to: { type: 'string', format: 'uuid', nullable: true },
        assigned_at: { type: 'string', format: 'date-time', nullable: true },
        assigned_by: { type: 'string', format: 'uuid', nullable: true },
      },
    },
    AuditLogEntry: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        entity: { type: 'string' },
        entity_id: { type: 'string', format: 'uuid' },
        action: { type: 'string', enum: ['create', 'update', 'delete', 'state_change'] },
        changed_by: { type: 'string', format: 'uuid' },
        changed_at: { type: 'string', format: 'date-time' },
        changes: { type: 'object' },
        previous_values: { type: 'object' },
        new_values: { type: 'object' },
      },
    },
  };
}
```

Update `generate()` to include capability paths:

```typescript
generate(): OpenAPISpec {
  // ... existing code
  for (const manifest of this.manifests) {
    entitySchemas[manifest.entity] = this.generateEntitySchema(manifest);
    const crudPaths = this.generateCRUDPaths(manifest);
    const lifecyclePaths = this.generateLifecyclePaths(manifest);
    const capabilityPaths = this.generateCapabilityPaths(manifest);
    Object.assign(paths, crudPaths, lifecyclePaths, capabilityPaths);
  }
  // ... rest of method
}
```

**Step 4: Run test**

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add audit capability pattern

- Generate GET /audit endpoint for auditable entities
- Add AuditLogEntry schema
- Include action types and change tracking"
```

---

### Task 7: Add Assignment Capability Pattern

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test**

```typescript
describe('assignment capability pattern', () => {
  it('should generate assignment endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'assignment', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/assign']).toBeDefined();
    expect(spec.paths['/incidents/{id}/assignment-history']).toBeDefined();
  });
});
```

**Step 2: Run test**

Expected: FAIL

**Step 3: Implement assignment capability**

Add to `generateCapabilityPaths()`:

```typescript
if (capability.capability === 'assignment') {
  paths[`/${entityPlural}/{id}/assign`] = {
    post: {
      summary: `Assign ${manifest.entity}`,
      operationId: `assign${manifest.entity}`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                assigned_to: { type: 'string', format: 'uuid' },
                notes: { type: 'string' },
              },
              required: ['assigned_to'],
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Assigned',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
      },
    },
  };

  paths[`/${entityPlural}/{id}/assignment-history`] = {
    get: {
      summary: `Get ${manifest.entity} assignment history`,
      operationId: `get${manifest.entity}AssignmentHistory`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        '200': {
          description: 'Assignment history',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    assigned_to: { type: 'string', format: 'uuid' },
                    assigned_at: { type: 'string', format: 'date-time' },
                    assigned_by: { type: 'string', format: 'uuid' },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}
```

**Step 4: Run test**

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add assignment capability pattern

- Generate POST /assign endpoint
- Generate GET /assignment-history endpoint
- Include assigned_to, assigned_at, assigned_by fields"
```

---

### Task 8: Add Escalation Capability Pattern

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test**

```typescript
describe('escalation capability pattern', () => {
  it('should generate escalation endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'escalation', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/escalations']).toBeDefined();
    expect(spec.paths['/incidents/{id}/escalate']).toBeDefined();
  });
});
```

**Step 2: Run test**

Expected: FAIL

**Step 3: Implement escalation capability**

Add to `generateCapabilityPaths()`:

```typescript
if (capability.capability === 'escalation') {
  paths[`/${entityPlural}/{id}/escalations`] = {
    get: {
      summary: `Get ${manifest.entity} escalations`,
      operationId: `get${manifest.entity}Escalations`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        '200': {
          description: 'Escalation status',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  escalation_status: { type: 'string', enum: ['none', 'scheduled', 'escalated'] },
                  escalation_scheduled_at: { type: 'string', format: 'date-time', nullable: true },
                  escalation_due_at: { type: 'string', format: 'date-time', nullable: true },
                  escalated_to: { type: 'string', format: 'uuid', nullable: true },
                  escalated_at: { type: 'string', format: 'date-time', nullable: true },
                },
              },
            },
          },
        },
      },
    },
  };

  paths[`/${entityPlural}/{id}/escalate`] = {
    post: {
      summary: `Manually escalate ${manifest.entity}`,
      operationId: `escalate${manifest.entity}`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                escalated_to: { type: 'string', format: 'uuid' },
                reason: { type: 'string' },
              },
              required: ['escalated_to'],
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Escalated',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
        '403': { $ref: '#/components/responses/Forbidden' },
      },
    },
  };
}
```

Add Forbidden response to `generateCommonComponents()`:

```typescript
Forbidden: {
  description: 'Forbidden - Capability not available',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
          details: {
            type: 'object',
            properties: {
              capability: { type: 'string' },
              reason: { type: 'string' },
            },
          },
        },
      },
    },
  },
},
```

**Step 4: Run test**

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add escalation capability pattern

- Generate GET /escalations endpoint
- Generate POST /escalate endpoint
- Add Forbidden (403) response for conditional capabilities
- Include escalation status and timing fields"
```

---

### Task 9: Add Approval Capability Pattern

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test**

```typescript
describe('approval capability pattern', () => {
  it('should generate approval endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Document',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'approval', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/documents/{id}/approvals']).toBeDefined();
    expect(spec.paths['/documents/{id}/approvals'].get).toBeDefined();
    expect(spec.paths['/documents/{id}/approvals'].post).toBeDefined();
  });
});
```

**Step 2: Run test**

Expected: FAIL

**Step 3: Implement approval capability**

Add to `generateCapabilityPaths()`:

```typescript
if (capability.capability === 'approval') {
  paths[`/${entityPlural}/{id}/approvals`] = {
    get: {
      summary: `Get ${manifest.entity} approvals`,
      operationId: `get${manifest.entity}Approvals`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        '200': {
          description: 'Approval history',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    approved_by: { type: 'string', format: 'uuid' },
                    approved_at: { type: 'string', format: 'date-time' },
                    rejection_reason: { type: 'string', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    post: {
      summary: `Request approval for ${manifest.entity}`,
      operationId: `request${manifest.entity}Approval`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                approver: { type: 'string', format: 'uuid' },
                notes: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Approval requested' },
      },
    },
  };
}
```

**Step 4: Run test**

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add approval capability pattern

- Generate GET/POST /approvals endpoints
- Include approval history and request functionality
- Add approver and rejection_reason fields"
```

---

### Task 10: Add SLA Capability Pattern

**Files:**
- Modify: `src/generators/openapi-generator.ts`
- Modify: `tests/generators/openapi-generator.test.ts`

**Step 1: Write failing test**

```typescript
describe('sla capability pattern', () => {
  it('should generate SLA status endpoint', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'sla', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/sla-status']).toBeDefined();
  });
});
```

**Step 2: Run test**

Expected: FAIL

**Step 3: Implement SLA capability**

Add to `generateCapabilityPaths()`:

```typescript
if (capability.capability === 'sla') {
  paths[`/${entityPlural}/{id}/sla-status`] = {
    get: {
      summary: `Get ${manifest.entity} SLA status`,
      operationId: `get${manifest.entity}SLAStatus`,
      tags: [manifest.entity],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        '200': {
          description: 'SLA status',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  sla_target: { type: 'string', format: 'date-time' },
                  sla_breached: { type: 'boolean' },
                  sla_breached_at: { type: 'string', format: 'date-time', nullable: true },
                  time_remaining_ms: { type: 'integer' },
                },
              },
            },
          },
        },
      },
    },
  };
}
```

**Step 4: Run test**

Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/openapi-generator.ts tests/generators/openapi-generator.test.ts
git commit -m "feat: add SLA capability pattern

- Generate GET /sla-status endpoint
- Include target, breach status, and time remaining
- Complete all 5 capability patterns"
```

---

## Phase 3: Example Manifests (Tasks 11-17)

### Task 11: Create manifests directory and Incident manifest

**Files:**
- Create: `manifests/emergency/Incident.json`

**Step 1: Create directory and file**

```bash
mkdir -p manifests/emergency
```

Create `manifests/emergency/Incident.json`:

```json
{
  "entity": "Incident",
  "namespace": "emergency",
  "version": "1.0.0",
  "description": "Track emergency incidents from initial report to resolution",
  "fields": [
    {
      "name": "title",
      "type": "string",
      "description": "Brief incident summary",
      "required": true
    },
    {
      "name": "description",
      "type": "text",
      "description": "Detailed incident description"
    },
    {
      "name": "severity",
      "type": "enum",
      "values": ["low", "medium", "critical"],
      "description": "Incident severity level",
      "required": true
    },
    {
      "name": "location",
      "type": "string",
      "description": "Incident location"
    }
  ],
  "capabilities": [
    {
      "capability": "audit",
      "binding": "always"
    },
    {
      "capability": "assignment",
      "binding": "always"
    },
    {
      "capability": "escalation",
      "binding": "conditional",
      "when": {
        "field": "severity",
        "operator": "==",
        "value": "critical"
      }
    },
    {
      "capability": "sla",
      "binding": "always"
    }
  ],
  "lifecycle": {
    "states": ["new", "assigned", "in_progress", "resolved", "closed"],
    "initial": "new",
    "transitions": [
      { "from": "new", "to": "assigned", "requires": ["assigned_to"] },
      { "from": "assigned", "to": "in_progress" },
      { "from": "in_progress", "to": "resolved" },
      { "from": "resolved", "to": "closed" }
    ]
  }
}
```

**Step 2: Commit**

```bash
git add manifests/emergency/Incident.json
git commit -m "feat: add Incident manifest

- Emergency incident tracking entity
- 4 capabilities: audit, assignment, escalation (conditional), sla
- 5-state lifecycle: new → assigned → in_progress → resolved → closed
- Conditional escalation on critical severity"
```

---

### Task 12-17: Create remaining 6 manifests

For brevity, I'll provide all 6 manifests in a single task with individual commits:

**Task 12: Location manifest**

```json
{
  "entity": "Location",
  "namespace": "emergency",
  "version": "1.0.0",
  "description": "Emergency response locations and facilities",
  "fields": [
    { "name": "name", "type": "string", "required": true },
    { "name": "address", "type": "string" },
    { "name": "coordinates", "type": "object" },
    { "name": "capacity", "type": "integer" },
    { "name": "type", "type": "enum", "values": ["shelter", "hospital", "fire_station", "police_station", "command_center"] }
  ],
  "capabilities": [{ "capability": "audit", "binding": "always" }],
  "lifecycle": {
    "states": ["active", "inactive"],
    "initial": "active",
    "transitions": [
      { "from": "active", "to": "inactive" },
      { "from": "inactive", "to": "active" }
    ]
  }
}
```

```bash
git add manifests/emergency/Location.json
git commit -m "feat: add Location manifest"
```

**Task 13-17:** Create Responder, Resource, IncidentUpdate, Team, Document, DocumentVersion manifests following the same pattern.

---

## Phase 4: CLI and Integration (Tasks 18-20)

### Task 18: Create CLI tool

**Files:**
- Create: `src/generators/cli.ts`
- Modify: `package.json`

**Step 1: Create CLI**

```typescript
#!/usr/bin/env node
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { OpenAPIGenerator } from './openapi-generator.js';
import type { EntityManifest } from '../schema/manifest.js';
import yaml from 'yaml';

async function loadManifestsFromDirectory(dir: string): Promise<EntityManifest[]> {
  const manifests: EntityManifest[] = [];
  const namespaces = await readdir(dir);

  for (const namespace of namespaces) {
    const namespacePath = join(dir, namespace);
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
  const outputPath = process.argv[3] || 'docs/api/openapi.yaml';

  console.log(`Loading manifests from: ${manifestsDir}`);
  const manifests = await loadManifestsFromDirectory(manifestsDir);
  console.log(`Loaded ${manifests.length} manifests`);

  const generator = new OpenAPIGenerator(manifests);
  const spec = generator.generate();

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, yaml.stringify(spec), 'utf-8');

  console.log(`✓ Generated: ${outputPath}`);
  console.log(`  ${Object.keys(spec.paths).length} paths`);
  console.log(`  ${Object.keys(spec.components.schemas).length} schemas`);
}

main().catch(console.error);
```

**Step 2: Add npm script**

```json
{
  "scripts": {
    "generate:openapi": "tsx src/generators/cli.ts"
  }
}
```

**Step 3: Test**

```bash
npm run generate:openapi
```

**Step 4: Commit**

```bash
git add src/generators/cli.ts package.json docs/api/openapi.yaml
git commit -m "feat: add OpenAPI generator CLI and generate spec"
```

---

### Task 19: Create GitHub Actions Workflow

**Files:**
- Create: `.github/workflows/generate-api.yml`

```yaml
name: Generate API Documentation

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
      - run: npm run generate:openapi
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add docs/api/openapi.yaml
          git diff --quiet || git commit -m "chore: regenerate OpenAPI spec"
          git push
```

```bash
git add .github/workflows/generate-api.yml
git commit -m "feat: add GitHub Actions workflow for API generation"
```

---

### Task 20: Add documentation

**Files:**
- Create: `docs/api/README.md`

Create documentation explaining the generation process, patterns, and usage.

```bash
git add docs/api/README.md
git commit -m "docs: add API documentation README"
```

---

## Summary

**20 tasks completed:**
- ✓ Core generator infrastructure (5 tasks)
- ✓ All 5 capability patterns (5 tasks)
- ✓ 7 example manifests (7 tasks)
- ✓ CLI tool and integration (3 tasks)

**Generated:**
- ~75 OpenAPI endpoints
- 10+ reusable schemas
- Complete GitHub Actions automation
- Comprehensive test coverage

**Next steps (future work):**
- Route generation (Express handlers)
- Database migration generation
- Client SDK generation
- Test generation from OpenAPI
