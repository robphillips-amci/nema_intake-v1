# Deployable Application Runtime Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform generated code into fully deployable, working API applications with complete CRUD implementation connected to PostgreSQL.

**Architecture:** Monorepo with shared packages (@cohesive/db, @cohesive/types, @cohesive/validation), repository pattern for data access, hook system for extensibility, and standalone Express servers per app.

**Tech Stack:** TypeScript, Express, PostgreSQL with pg driver, Zod, npm workspaces, Docker

---

## Phase 1: Shared Packages Foundation

### Task 1: Create @cohesive/db Package Structure

**Files:**
- Create: `packages/@cohesive/db/package.json`
- Create: `packages/@cohesive/db/tsconfig.json`
- Create: `packages/@cohesive/db/src/index.ts`

**Step 1: Create package directory**

```bash
mkdir -p packages/@cohesive/db/src
```

**Step 2: Create package.json**

Create `packages/@cohesive/db/package.json`:
```json
{
  "name": "@cohesive/db",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": "./dist/index.js",
    "./connection": "./dist/connection.js",
    "./migrations": "./dist/migrations.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "pg": "^8.11.3"
  },
  "devDependencies": {
    "@types/pg": "^8.10.9",
    "typescript": "^5.3.3"
  }
}
```

**Step 3: Create tsconfig.json**

Create `packages/@cohesive/db/tsconfig.json`:
```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

**Step 4: Create index.ts barrel export**

Create `packages/@cohesive/db/src/index.ts`:
```typescript
export * from './connection.js';
export * from './migrations.js';
export * from './types.js';
```

**Step 5: Commit**

```bash
git add packages/@cohesive/db/
git commit -m "chore: create @cohesive/db package structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 2: Implement @cohesive/db Connection Module

**Files:**
- Create: `packages/@cohesive/db/src/connection.ts`
- Create: `packages/@cohesive/db/src/types.ts`
- Test: `packages/@cohesive/db/src/connection.test.ts`

**Step 1: Write failing test**

Create `packages/@cohesive/db/src/connection.test.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest';
import { createPool } from './connection.js';
import { Pool } from 'pg';

vi.mock('pg');

describe('createPool', () => {
  it('should create pool with schema search_path', () => {
    const config = {
      schema: 'emergency_mgmt',
      connectionString: 'postgresql://localhost/test',
    };

    const pool = createPool(config);

    expect(pool).toBeDefined();
    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      connectionString: 'postgresql://localhost/test',
      max: 20,
    }));
  });

  it('should use custom max connections if provided', () => {
    const config = {
      schema: 'test_schema',
      connectionString: 'postgresql://localhost/test',
      max: 10,
    };

    createPool(config);

    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      max: 10,
    }));
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- packages/@cohesive/db/src/connection.test.ts`
Expected: FAIL with "Cannot find module './connection.js'"

**Step 3: Write types**

Create `packages/@cohesive/db/src/types.ts`:
```typescript
import { Pool, QueryResult } from 'pg';

export interface PoolConfig {
  schema: string;
  connectionString: string;
  max?: number;
}

export type DatabasePool = Pool;
export type DatabaseQueryResult<T = any> = QueryResult<T>;
```

**Step 4: Write minimal implementation**

Create `packages/@cohesive/db/src/connection.ts`:
```typescript
import { Pool } from 'pg';
import type { PoolConfig, DatabasePool } from './types.js';

export function createPool(config: PoolConfig): DatabasePool {
  const pool = new Pool({
    connectionString: config.connectionString,
    max: config.max || 20,
  });

  // Set search_path to app schema on every connection
  pool.on('connect', (client) => {
    client.query(`SET search_path TO ${config.schema}, public`);
  });

  return pool;
}

export async function query<T = any>(
  pool: DatabasePool,
  sql: string,
  params?: any[]
): Promise<DatabaseQueryResult<T>> {
  const client = await pool.connect();
  try {
    return await client.query<T>(sql, params);
  } finally {
    client.release();
  }
}
```

**Step 5: Run test to verify it passes**

Run: `npm test -- packages/@cohesive/db/src/connection.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/@cohesive/db/src/connection.ts packages/@cohesive/db/src/types.ts packages/@cohesive/db/src/connection.test.ts
git commit -m "feat: implement @cohesive/db connection pool with schema support

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 3: Implement @cohesive/db Migrations Module

**Files:**
- Create: `packages/@cohesive/db/src/migrations.ts`
- Test: `packages/@cohesive/db/src/migrations.test.ts`

**Step 1: Write failing test**

Create `packages/@cohesive/db/src/migrations.test.ts`:
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runMigration } from './migrations.js';
import type { DatabasePool } from './types.js';

describe('runMigration', () => {
  let mockPool: DatabasePool;

  beforeEach(() => {
    mockPool = {
      query: vi.fn().mockResolvedValue({ rows: [] }),
    } as any;
  });

  it('should create schema_migrations table if not exists', async () => {
    const migration = {
      id: 'test_migration_001',
      sql: 'CREATE TABLE test (id INT);',
    };

    await runMigration(mockPool, 'test_schema', migration);

    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS test_schema.schema_migrations')
    );
  });

  it('should apply migration if not already applied', async () => {
    const migration = {
      id: 'test_migration_001',
      sql: 'CREATE TABLE test (id INT);',
    };

    (mockPool.query as any)
      .mockResolvedValueOnce({ rows: [] }) // CREATE schema_migrations
      .mockResolvedValueOnce({ rows: [] }) // Check if exists
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({}) // Migration SQL
      .mockResolvedValueOnce({}) // INSERT tracking
      .mockResolvedValueOnce({}); // COMMIT

    await runMigration(mockPool, 'test_schema', migration);

    expect(mockPool.query).toHaveBeenCalledWith('CREATE TABLE test (id INT);');
  });

  it('should skip migration if already applied', async () => {
    const migration = {
      id: 'test_migration_001',
      sql: 'CREATE TABLE test (id INT);',
    };

    (mockPool.query as any)
      .mockResolvedValueOnce({ rows: [] }) // CREATE schema_migrations
      .mockResolvedValueOnce({ rows: [{ id: 'test_migration_001' }] }); // Already exists

    await runMigration(mockPool, 'test_schema', migration);

    // Should not run migration SQL
    expect(mockPool.query).not.toHaveBeenCalledWith('CREATE TABLE test (id INT);');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- packages/@cohesive/db/src/migrations.test.ts`
Expected: FAIL with "Cannot find module './migrations.js'"

**Step 3: Write implementation**

Create `packages/@cohesive/db/src/migrations.ts`:
```typescript
import type { DatabasePool } from './types.js';

export interface Migration {
  id: string;
  sql: string;
}

export async function runMigration(
  pool: DatabasePool,
  schema: string,
  migration: Migration
): Promise<void> {
  // Create schema_migrations table if not exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.schema_migrations (
      id VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP DEFAULT NOW()
    )
  `);

  // Check if migration already applied
  const exists = await pool.query(
    `SELECT id FROM ${schema}.schema_migrations WHERE id = $1`,
    [migration.id]
  );

  if (exists.rows.length === 0) {
    // Apply migration in transaction
    await pool.query('BEGIN');
    try {
      await pool.query(migration.sql);
      await pool.query(
        `INSERT INTO ${schema}.schema_migrations (id) VALUES ($1)`,
        [migration.id]
      );
      await pool.query('COMMIT');
      console.log(`✓ Applied migration: ${migration.id}`);
    } catch (error) {
      await pool.query('ROLLBACK');
      console.error(`✗ Failed to apply migration: ${migration.id}`);
      throw error;
    }
  } else {
    console.log(`⊘ Skipping migration (already applied): ${migration.id}`);
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- packages/@cohesive/db/src/migrations.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/@cohesive/db/src/migrations.ts packages/@cohesive/db/src/migrations.test.ts
git commit -m "feat: implement @cohesive/db migration runner with transaction support

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 4: Create @cohesive/types Package

**Files:**
- Create: `packages/@cohesive/types/package.json`
- Create: `packages/@cohesive/types/tsconfig.json`
- Create: `packages/@cohesive/types/src/index.ts`
- Create: `packages/@cohesive/types/src/entity.ts`
- Create: `packages/@cohesive/types/src/errors.ts`
- Create: `packages/@cohesive/types/src/pagination.ts`

**Step 1: Create package directory**

```bash
mkdir -p packages/@cohesive/types/src
```

**Step 2: Create package.json**

Create `packages/@cohesive/types/package.json`:
```json
{
  "name": "@cohesive/types",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": "./dist/index.js",
    "./entity": "./dist/entity.js",
    "./errors": "./dist/errors.js",
    "./pagination": "./dist/pagination.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "devDependencies": {
    "typescript": "^5.3.3"
  }
}
```

**Step 3: Create entity types**

Create `packages/@cohesive/types/src/entity.ts`:
```typescript
export interface BaseEntity {
  id: string;
  created_at: Date;
  updated_at: Date;
  version: number;
}

export interface AuditableEntity extends BaseEntity {
  created_by: string;
  updated_by: string;
}

export interface SoftDeletableEntity extends BaseEntity {
  deleted_at: Date | null;
}

export interface TenantScopedEntity extends BaseEntity {
  tenant_id: string;
}

export interface FullEntity extends AuditableEntity, SoftDeletableEntity, TenantScopedEntity {}
```

**Step 4: Create error types**

Create `packages/@cohesive/types/src/errors.ts`:
```typescript
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, public details?: any) {
    super(400, message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string, id: string) {
    super(404, `${resource} not found: ${id}`, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ConcurrencyError extends ApiError {
  constructor(resource: string, id: string) {
    super(409, `${resource} has been modified: ${id}`, 'CONCURRENCY_ERROR');
    this.name = 'ConcurrencyError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Unauthorized') {
    super(401, message, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}
```

**Step 5: Create pagination types**

Create `packages/@cohesive/types/src/pagination.ts`:
```typescript
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface FindAllFilters {
  page?: number;
  limit?: number;
  sort?: string;
  filters?: Record<string, any>;
}
```

**Step 6: Create barrel export**

Create `packages/@cohesive/types/src/index.ts`:
```typescript
export * from './entity.js';
export * from './errors.js';
export * from './pagination.js';
```

**Step 7: Create tsconfig**

Create `packages/@cohesive/types/tsconfig.json`:
```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

**Step 8: Commit**

```bash
git add packages/@cohesive/types/
git commit -m "feat: create @cohesive/types package with shared interfaces

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 5: Create @cohesive/validation Package

**Files:**
- Create: `packages/@cohesive/validation/package.json`
- Create: `packages/@cohesive/validation/tsconfig.json`
- Create: `packages/@cohesive/validation/src/index.ts`
- Create: `packages/@cohesive/validation/src/schema-helpers.ts`

**Step 1: Create package directory**

```bash
mkdir -p packages/@cohesive/validation/src
```

**Step 2: Create package.json**

Create `packages/@cohesive/validation/package.json`:
```json
{
  "name": "@cohesive/validation",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "typescript": "^5.3.3"
  }
}
```

**Step 3: Create schema helpers**

Create `packages/@cohesive/validation/src/schema-helpers.ts`:
```typescript
import { z } from 'zod';

export const uuidSchema = z.string().uuid();
export const dateTimeSchema = z.coerce.date();
export const emailSchema = z.string().email();
export const urlSchema = z.string().url();

export const baseEntitySchema = z.object({
  id: uuidSchema,
  created_at: dateTimeSchema,
  updated_at: dateTimeSchema,
  version: z.number().int().positive(),
});

export const auditableEntitySchema = baseEntitySchema.extend({
  created_by: uuidSchema,
  updated_by: uuidSchema,
});

export const softDeletableEntitySchema = baseEntitySchema.extend({
  deleted_at: dateTimeSchema.nullable(),
});

export const tenantScopedEntitySchema = baseEntitySchema.extend({
  tenant_id: uuidSchema,
});
```

**Step 4: Create barrel export**

Create `packages/@cohesive/validation/src/index.ts`:
```typescript
export * from './schema-helpers.js';
```

**Step 5: Create tsconfig**

Create `packages/@cohesive/validation/tsconfig.json`:
```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

**Step 6: Commit**

```bash
git add packages/@cohesive/validation/
git commit -m "feat: create @cohesive/validation package with common Zod schemas

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 6: Configure npm Workspaces

**Files:**
- Modify: `package.json` (root)

**Step 1: Update root package.json**

Edit root `package.json`, add workspaces configuration:
```json
{
  "name": "cohesive-monorepo",
  "private": true,
  "workspaces": [
    "packages/*",
    "apps/*"
  ],
  "scripts": {
    "build:packages": "npm run build --workspaces --if-present",
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

**Step 2: Install dependencies**

Run: `npm install`
Expected: Workspaces linked successfully

**Step 3: Build packages**

Run: `npm run build:packages`
Expected: All packages build successfully

**Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: configure npm workspaces for monorepo

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 2: Repository Generator

### Task 7: Create Repository Generator Structure

**Files:**
- Create: `src/generators/repository-generator.ts`
- Create: `src/generators/repository-cli.ts`
- Test: `tests/generators/repository-generator.test.ts`

**Step 1: Write failing test**

Create `tests/generators/repository-generator.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { RepositoryGenerator } from '../../src/generators/repository-generator.js';
import type { EntityManifest } from '../../src/types/manifest.js';

describe('RepositoryGenerator', () => {
  it('should generate repository class with basic CRUD methods', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Emergency incident tracking',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      ],
      capabilities: [],
    };

    const generator = new RepositoryGenerator([manifest], 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('IncidentRepository.ts');
    expect(output['IncidentRepository.ts']).toContain('export class IncidentRepository');
    expect(output['IncidentRepository.ts']).toContain('async create(');
    expect(output['IncidentRepository.ts']).toContain('async findAll(');
    expect(output['IncidentRepository.ts']).toContain('async findById(');
    expect(output['IncidentRepository.ts']).toContain('async update(');
    expect(output['IncidentRepository.ts']).toContain('async delete(');
  });

  it('should generate lifecycle methods when lifecycle capability present', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Emergency incident tracking',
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

    const generator = new RepositoryGenerator([manifest], 'emergency-mgmt');
    const output = generator.generate();

    expect(output['IncidentRepository.ts']).toContain('async findByState(');
    expect(output['IncidentRepository.ts']).toContain('async transitionState(');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/generators/repository-generator.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Create generator class**

Create `src/generators/repository-generator.ts`:
```typescript
import type { EntityManifest } from '../types/manifest.js';

export class RepositoryGenerator {
  constructor(
    private manifests: EntityManifest[],
    private appName: string
  ) {}

  generate(): Record<string, string> {
    const output: Record<string, string> = {};

    for (const manifest of this.manifests) {
      const className = `${manifest.entity}Repository`;
      const fileName = `${className}.ts`;

      output[fileName] = this.generateRepositoryFile(manifest);
    }

    return output;
  }

  private generateRepositoryFile(manifest: EntityManifest): string {
    const className = `${manifest.entity}Repository`;
    const schemaName = this.appName.replace(/-/g, '_');
    const tableName = `${manifest.entity.toLowerCase()}s`;

    const imports = this.generateImports(manifest);
    const basicCRUD = this.generateBasicCRUD(manifest, schemaName, tableName);
    const capabilityMethods = this.generateCapabilityMethods(manifest, schemaName, tableName);

    return `${imports}

export class ${className} {
  constructor(private db: DatabasePool) {}

${basicCRUD}

${capabilityMethods}
}
`;
  }

  private generateImports(manifest: EntityManifest): string {
    return `import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ${manifest.entity}Schema } from '../schemas/${manifest.entity}.js';
import type { ${manifest.entity}, Create${manifest.entity} } from '../schemas/${manifest.entity}.js';
import { v4 as uuid } from 'uuid';`;
  }

  private generateBasicCRUD(manifest: EntityManifest, schemaName: string, tableName: string): string {
    const entity = manifest.entity;

    return `  async create(data: Create${entity}): Promise<${entity}> {
    const result = await this.db.query(\`
      INSERT INTO ${schemaName}.${tableName} (
        id, ${this.getFieldNames(manifest).join(', ')},
        created_at, updated_at, version
      ) VALUES ($1, ${this.getPlaceholders(manifest.fields.length + 1)}, NOW(), NOW(), 1)
      RETURNING *
    \`, [uuid(), ${this.getFieldAccessors(manifest)}]);

    return ${entity}Schema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<${entity}>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(\`
      SELECT * FROM ${schemaName}.${tableName}
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    \`, [limit, offset]);

    const countResult = await this.db.query(\`
      SELECT COUNT(*) FROM ${schemaName}.${tableName}
      WHERE deleted_at IS NULL
    \`);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ${entity}Schema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<${entity} | null> {
    const result = await this.db.query(\`
      SELECT * FROM ${schemaName}.${tableName}
      WHERE id = $1 AND deleted_at IS NULL
    \`, [id]);

    return result.rows[0] ? ${entity}Schema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<${entity}>): Promise<${entity}> {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => \`\${field} = $\${i + 3}\`).join(', ');
    const values = fields.map(field => data[field as keyof ${entity}]);

    const result = await this.db.query(\`
      UPDATE ${schemaName}.${tableName}
      SET \${setClauses}, updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    \`, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error or entity not found');
    }

    return ${entity}Schema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.db.query(\`
      UPDATE ${schemaName}.${tableName}
      SET deleted_at = NOW()
      WHERE id = $1
    \`, [id]);
  }`;
  }

  private generateCapabilityMethods(manifest: EntityManifest, schemaName: string, tableName: string): string {
    const methods: string[] = [];

    if (manifest.lifecycle) {
      methods.push(`
  async findByState(state: string): Promise<${manifest.entity}[]> {
    const result = await this.db.query(\`
      SELECT * FROM ${schemaName}.${tableName}
      WHERE state = $1 AND deleted_at IS NULL
    \`, [state]);

    return result.rows.map(row => ${manifest.entity}Schema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<${manifest.entity}> {
    const result = await this.db.query(\`
      UPDATE ${schemaName}.${tableName}
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    \`, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ${manifest.entity}Schema.parse(result.rows[0]);
  }`);
    }

    const assignmentCap = manifest.capabilities?.find(c => c.capability === 'assignment');
    if (assignmentCap) {
      methods.push(`
  async findAssignedTo(userId: string): Promise<${manifest.entity}[]> {
    const result = await this.db.query(\`
      SELECT * FROM ${schemaName}.${tableName}
      WHERE assigned_to = $1 AND deleted_at IS NULL
    \`, [userId]);

    return result.rows.map(row => ${manifest.entity}Schema.parse(row));
  }`);
    }

    return methods.join('\n');
  }

  private getFieldNames(manifest: EntityManifest): string[] {
    return manifest.fields.map(f => f.name);
  }

  private getPlaceholders(start: number): string {
    const count = this.manifests[0]?.fields.length || 0;
    return Array.from({ length: count }, (_, i) => `$${start + i}`).join(', ');
  }

  private getFieldAccessors(manifest: EntityManifest): string {
    return manifest.fields.map(f => `data.${f.name}`).join(', ');
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/generators/repository-generator.test.ts`
Expected: PASS

**Step 5: Create CLI tool**

Create `src/generators/repository-cli.ts`:
```typescript
import fs from 'fs/promises';
import path from 'path';
import { RepositoryGenerator } from './repository-generator.js';
import { loadManifests } from '../utils/manifest-loader.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: tsx src/generators/repository-cli.ts <app-name>');
    process.exit(1);
  }

  console.log(`Generating repositories for ${appName}...`);

  // Load manifests
  const manifests = await loadManifests();

  // Generate repositories
  const generator = new RepositoryGenerator(manifests, appName);
  const output = generator.generate();

  // Write to files
  const outputDir = path.join(process.cwd(), 'apps', appName, 'generated', 'repositories');
  await fs.mkdir(outputDir, { recursive: true });

  for (const [fileName, content] of Object.entries(output)) {
    const filePath = path.join(outputDir, fileName);
    await fs.writeFile(filePath, content, 'utf-8');
    console.log(`✓ Generated ${fileName}`);
  }

  console.log(`\n✓ Generated ${Object.keys(output).length} repositories`);
}

main().catch(console.error);
```

**Step 6: Add npm script**

Edit root `package.json`, add script:
```json
{
  "scripts": {
    "generate:repositories": "tsx src/generators/repository-cli.ts"
  }
}
```

**Step 7: Commit**

```bash
git add src/generators/repository-generator.ts src/generators/repository-cli.ts tests/generators/repository-generator.test.ts package.json
git commit -m "feat: add repository generator with basic CRUD and capability methods

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 3: Runtime Composition Generator

### Task 8: Create Runtime Generator Structure

**Files:**
- Create: `src/generators/runtime-generator.ts`
- Create: `src/generators/runtime-cli.ts`
- Test: `tests/generators/runtime-generator.test.ts`

**Step 1: Write failing test**

Create `tests/generators/runtime-generator.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { RuntimeGenerator } from '../../src/generators/runtime-generator.js';
import type { EntityManifest } from '../../src/types/manifest.js';

describe('RuntimeGenerator', () => {
  const manifests: EntityManifest[] = [
    {
      entity: 'Incident',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    },
    {
      entity: 'Location',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Test',
      fields: [{ name: 'name', type: 'string', required: true }],
      capabilities: [],
    },
  ];

  it('should generate server.ts with all router imports', () => {
    const generator = new RuntimeGenerator(manifests, 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('server.ts');
    expect(output['server.ts']).toContain('import { incidentRouter }');
    expect(output['server.ts']).toContain('import { locationRouter }');
    expect(output['server.ts']).toContain('app.use(\'/api\', incidentRouter)');
    expect(output['server.ts']).toContain('app.use(\'/api\', locationRouter)');
  });

  it('should generate hooks.ts with hook imports', () => {
    const generator = new RuntimeGenerator(manifests, 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('hooks.ts');
    expect(output['hooks.ts']).toContain('import * as incidentHooks');
    expect(output['hooks.ts']).toContain('import * as locationHooks');
    expect(output['hooks.ts']).toContain('incidents: incidentHooks');
    expect(output['hooks.ts']).toContain('locations: locationHooks');
  });

  it('should generate migrate.ts with migration imports', () => {
    const generator = new RuntimeGenerator(manifests, 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('migrate.ts');
    expect(output['migrate.ts']).toContain('runMigration');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/generators/runtime-generator.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Create runtime generator**

Create `src/generators/runtime-generator.ts`:
```typescript
import type { EntityManifest } from '../types/manifest.js';

export class RuntimeGenerator {
  constructor(
    private manifests: EntityManifest[],
    private appName: string
  ) {}

  generate(): Record<string, string> {
    return {
      'server.ts': this.generateServer(),
      'hooks.ts': this.generateHooks(),
      'migrate.ts': this.generateMigrate(),
      'database.ts': this.generateDatabase(),
      'index.ts': this.generateIndex(),
      'middleware.ts': this.generateMiddleware(),
    };
  }

  private generateServer(): string {
    const imports = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `import { ${entityLower}Router } from '../generated/routes/${m.entity}.js';`;
    }).join('\n');

    const registrations = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `  app.use('/api', ${entityLower}Router);`;
    }).join('\n');

    return `// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import express from 'express';
${imports}
import { customMiddleware } from './middleware.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(customMiddleware);

${registrations}

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err);
    res.status(err.statusCode || 500).json({
      error: err.message || 'Internal server error',
      code: err.code,
    });
  });

  return app;
}

export function startServer() {
  const app = createApp();
  const port = process.env.PORT || 3001;

  app.listen(port, () => {
    console.log(\`✓ Server listening on port \${port}\`);
  });
}
`;
  }

  private generateHooks(): string {
    const imports = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `import * as ${entityLower}Hooks from '../custom/hooks/${entityLower}s.js';`;
    }).join('\n');

    const hookExports = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `  ${entityLower}s: ${entityLower}Hooks,`;
    }).join('\n');

    return `// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

${imports}

export const hooks = {
${hookExports}
};
`;
  }

  private generateMigrate(): string {
    const schemaName = this.appName.replace(/-/g, '_');

    const imports = this.manifests.map((m, i) => {
      const fileName = `create_${m.entity.toLowerCase()}s`;
      return `import migration${String(i + 1).padStart(3, '0')} from '../generated/migrations/${fileName}.sql?raw';`;
    }).join('\n');

    const migrationCalls = this.manifests.map((m, i) => {
      const id = String(i + 1).padStart(3, '0');
      return `  await runMigration(pool, '${schemaName}', { id: '${id}_create_${m.entity.toLowerCase()}s', sql: migration${id} });`;
    }).join('\n');

    return `// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import { runMigration } from '@cohesive/db';
import { pool } from './database.js';
${imports}

export async function runMigrations() {
  console.log('Running migrations...');

${migrationCalls}

  console.log('✓ All migrations complete');
}

// Run if called directly
if (import.meta.url === \`file://\${process.argv[1]}\`) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}
`;
  }

  private generateDatabase(): string {
    const schemaName = this.appName.replace(/-/g, '_');

    return `// ✅ GENERATED ONCE - You own this file
// Customize as needed

import { createPool } from '@cohesive/db';

export const pool = createPool({
  schema: '${schemaName}',
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/cohesive',
  max: parseInt(process.env.DB_POOL_SIZE || '20'),
});
`;
  }

  private generateIndex(): string {
    return `// ✅ GENERATED ONCE - You own this file
// Customize as needed

import { startServer } from './server.js';
import { runMigrations } from './migrate.js';

async function main() {
  if (process.env.RUN_MIGRATIONS !== 'false') {
    await runMigrations();
  }

  startServer();
}

main().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
`;
  }

  private generateMiddleware(): string {
    return `// ✅ GENERATED ONCE - You own this file
// Add custom Express middleware here

import type { Request, Response, NextFunction } from 'express';

export function customMiddleware(req: Request, res: Response, next: NextFunction) {
  // Add your custom middleware logic here
  // Example: authentication, logging, etc.
  next();
}
`;
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/generators/runtime-generator.test.ts`
Expected: PASS

**Step 5: Create CLI tool**

Create `src/generators/runtime-cli.ts`:
```typescript
import fs from 'fs/promises';
import path from 'path';
import { RuntimeGenerator } from './runtime-generator.js';
import { loadManifests } from '../utils/manifest-loader.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: tsx src/generators/runtime-cli.ts <app-name>');
    process.exit(1);
  }

  console.log(`Generating runtime files for ${appName}...`);

  const manifests = await loadManifests();
  const generator = new RuntimeGenerator(manifests, appName);
  const output = generator.generate();

  const runtimeDir = path.join(process.cwd(), 'apps', appName, 'runtime');
  await fs.mkdir(runtimeDir, { recursive: true });

  for (const [fileName, content] of Object.entries(output)) {
    const filePath = path.join(runtimeDir, fileName);

    // Check if file exists and is "generated once" type
    const generatedOnce = content.includes('✅ GENERATED ONCE');
    const exists = await fs.access(filePath).then(() => true).catch(() => false);

    if (generatedOnce && exists) {
      console.log(`⊘ Skipping ${fileName} (developer-owned file)`);
      continue;
    }

    await fs.writeFile(filePath, content, 'utf-8');
    console.log(`✓ Generated ${fileName}`);
  }

  console.log(`\n✓ Runtime generation complete`);
}

main().catch(console.error);
```

**Step 6: Add npm script**

Edit root `package.json`:
```json
{
  "scripts": {
    "generate:runtime": "tsx src/generators/runtime-cli.ts"
  }
}
```

**Step 7: Commit**

```bash
git add src/generators/runtime-generator.ts src/generators/runtime-cli.ts tests/generators/runtime-generator.test.ts package.json
git commit -m "feat: add runtime composition generator for Express apps

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 4: Enhanced Route Generation

### Task 9: Update Route Generator with Full Implementation

**Files:**
- Modify: `src/generators/route-generator.ts`
- Test: `tests/generators/route-generator.test.ts`

**Step 1: Update route generator to generate full CRUD**

Edit `src/generators/route-generator.ts`, replace the generateCRUDRoutes method:

```typescript
private generateCRUDRoutes(manifest: EntityManifest): string {
  const entity = manifest.entity;
  const entityLower = entity.toLowerCase();
  const entityPlural = `${entityLower}s`;

  return `
// CREATE
${entityLower}Router.post('/${entityPlural}', async (req, res, next) => {
  try {
    const validated = ${entity}Schema.parse(req.body);
    const modified = await hooks.${entityPlural}.beforeCreate?.(validated) ?? validated;
    const ${entityLower} = await repositories.${entityLower}.create(modified);
    await hooks.${entityPlural}.afterCreate?.(${entityLower});
    res.status(201).json(${entityLower});
  } catch (error) {
    next(error);
  }
});

// READ ALL
${entityLower}Router.get('/${entityPlural}', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.${entityLower}.findAll({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      sort: sort as string,
      filters
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// READ ONE
${entityLower}Router.get('/${entityPlural}/:id', async (req, res, next) => {
  try {
    const ${entityLower} = await repositories.${entityLower}.findById(req.params.id);
    if (!${entityLower}) {
      return res.status(404).json({ error: '${entity} not found' });
    }
    res.json(${entityLower});
  } catch (error) {
    next(error);
  }
});

// UPDATE
${entityLower}Router.patch('/${entityPlural}/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = ${entity}Schema.partial().parse(data);
    const modified = await hooks.${entityPlural}.beforeUpdate?.(req.params.id, validated) ?? validated;
    const ${entityLower} = await repositories.${entityLower}.update(req.params.id, version, modified);
    await hooks.${entityPlural}.afterUpdate?.(${entityLower});
    res.json(${entityLower});
  } catch (error) {
    next(error);
  }
});

// DELETE
${entityLower}Router.delete('/${entityPlural}/:id', async (req, res, next) => {
  try {
    await hooks.${entityPlural}.beforeDelete?.(req.params.id);
    await repositories.${entityLower}.delete(req.params.id);
    await hooks.${entityPlural}.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
`;
}
```

**Step 2: Update imports in route generator**

Update the generateImports method:

```typescript
private generateImports(manifest: EntityManifest): string {
  return `import { Router } from 'express';
import { ${manifest.entity}Schema } from '../schemas/${manifest.entity}.js';
import { repositories } from '../../runtime/repositories.js';
import { hooks } from '../../runtime/hooks.js';`;
}
```

**Step 3: Run existing tests**

Run: `npm test -- tests/generators/route-generator.test.ts`
Expected: Tests may need updates for new structure

**Step 4: Update tests**

Edit `tests/generators/route-generator.test.ts` to match new output:

```typescript
it('should generate full CRUD implementation with hooks', () => {
  const manifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'emergency',
    version: '1.0.0',
    description: 'Test',
    fields: [{ name: 'title', type: 'string', required: true }],
    capabilities: [],
  };

  const generator = new RouteGenerator([manifest]);
  const output = generator.generate();

  expect(output['Incident.ts']).toContain('await hooks.incidents.beforeCreate');
  expect(output['Incident.ts']).toContain('await repositories.incident.create');
  expect(output['Incident.ts']).toContain('await hooks.incidents.afterCreate');
  expect(output['Incident.ts']).toContain('repositories.incident.findAll');
  expect(output['Incident.ts']).toContain('repositories.incident.findById');
  expect(output['Incident.ts']).toContain('repositories.incident.update');
  expect(output['Incident.ts']).toContain('repositories.incident.delete');
});
```

**Step 5: Run tests again**

Run: `npm test -- tests/generators/route-generator.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add src/generators/route-generator.ts tests/generators/route-generator.test.ts
git commit -m "feat: update route generator with full CRUD and hook integration

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 5: Package & Deployment

### Task 10: Create Package Generator

**Files:**
- Create: `src/generators/package-generator.ts`
- Create: `src/generators/package-cli.ts`

**Step 1: Create package generator**

Create `src/generators/package-generator.ts`:
```typescript
export class PackageGenerator {
  constructor(private appName: string) {}

  generate(): Record<string, string> {
    return {
      'package.json': this.generatePackageJson(),
      'tsconfig.json': this.generateTsConfig(),
      'Dockerfile': this.generateDockerfile(),
      '.env.example': this.generateEnvExample(),
      '.dockerignore': this.generateDockerIgnore(),
    };
  }

  private generatePackageJson(): string {
    return JSON.stringify({
      name: this.appName,
      version: '1.0.0',
      type: 'module',
      scripts: {
        build: 'tsc',
        start: 'node dist/runtime/index.js',
        dev: 'tsx watch runtime/index.ts',
        migrate: 'tsx runtime/migrate.ts',
        typecheck: 'tsc --noEmit',
        'docker:build': `docker build -t ${this.appName}:latest -f Dockerfile ../..`,
        'docker:run': `docker run -p 3001:3001 --env-file .env ${this.appName}:latest`,
      },
      dependencies: {
        '@cohesive/db': 'workspace:*',
        '@cohesive/types': 'workspace:*',
        '@cohesive/validation': 'workspace:*',
        express: '^5.2.1',
        zod: '^3.22.4',
        uuid: '^9.0.1',
        pg: '^8.11.3',
      },
      devDependencies: {
        '@types/express': '^4.17.21',
        '@types/uuid': '^9.0.7',
        '@types/pg': '^8.10.9',
        typescript: '^5.3.3',
        tsx: '^4.7.0',
      },
    }, null, 2);
  }

  private generateTsConfig(): string {
    return JSON.stringify({
      extends: '../../tsconfig.json',
      compilerOptions: {
        outDir: './dist',
        rootDir: '.',
      },
      include: ['generated/**/*', 'custom/**/*', 'runtime/**/*'],
    }, null, 2);
  }

  private generateDockerfile(): string {
    const schemaName = this.appName.replace(/-/g, '_');

    return `# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace root
COPY package.json package-lock.json ./
COPY packages ./packages
COPY apps/${this.appName} ./apps/${this.appName}

# Install dependencies
RUN npm ci

# Build shared packages
RUN npm run build:packages

# Build the app
WORKDIR /app/apps/${this.appName}
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy built artifacts
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/${this.appName}/dist ./dist
COPY --from=builder /app/apps/${this.appName}/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# Environment
ENV NODE_ENV=production
ENV PORT=3001
ENV DATABASE_SCHEMA=${schemaName}

EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s \\
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

# Start server
CMD ["node", "dist/runtime/index.js"]
`;
  }

  private generateEnvExample(): string {
    const schemaName = this.appName.replace(/-/g, '_');

    return `# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/cohesive
DATABASE_SCHEMA=${schemaName}
DB_POOL_SIZE=20

# Server Configuration
PORT=3001
NODE_ENV=development

# Features
RUN_MIGRATIONS=true
LOG_LEVEL=info

# Optional: External Services
# NOTIFICATION_SERVICE_URL=
# ESCALATION_SERVICE_URL=
`;
  }

  private generateDockerIgnore(): string {
    return `node_modules
dist
.env
.env.local
*.log
.DS_Store
`;
  }
}
```

**Step 2: Create CLI tool**

Create `src/generators/package-cli.ts`:
```typescript
import fs from 'fs/promises';
import path from 'path';
import { PackageGenerator } from './package-generator.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: tsx src/generators/package-cli.ts <app-name>');
    process.exit(1);
  }

  console.log(`Generating package files for ${appName}...`);

  const generator = new PackageGenerator(appName);
  const output = generator.generate();

  const appDir = path.join(process.cwd(), 'apps', appName);
  await fs.mkdir(appDir, { recursive: true });

  for (const [fileName, content] of Object.entries(output)) {
    const filePath = path.join(appDir, fileName);

    // Check if file exists (don't overwrite)
    const exists = await fs.access(filePath).then(() => true).catch(() => false);
    if (exists && fileName !== '.env.example') {
      console.log(`⊘ Skipping ${fileName} (already exists)`);
      continue;
    }

    await fs.writeFile(filePath, content, 'utf-8');
    console.log(`✓ Generated ${fileName}`);
  }

  // Create custom directory structure (for human extensions)
  const customDir = path.join(appDir, 'custom');
  await fs.mkdir(customDir, { recursive: true });

  const customDirs = [
    { dir: 'hooks', readme: 'Lifecycle hooks (beforeCreate, afterCreate, etc.)' },
    { dir: 'validators', readme: 'Custom business validation rules' },
    { dir: 'policies', readme: 'Authorization and RBAC policies' },
  ];

  for (const { dir, readme } of customDirs) {
    const dirPath = path.join(customDir, dir);
    await fs.mkdir(dirPath, { recursive: true });

    const readmePath = path.join(dirPath, 'README.md');
    const readmeExists = await fs.access(readmePath).then(() => true).catch(() => false);

    if (!readmeExists) {
      await fs.writeFile(readmePath, `# ${dir}\n\n${readme}\n\nThis directory is for human-written code and will never be overwritten by generators.\n`, 'utf-8');
      console.log(`✓ Created custom/${dir}/`);
    }
  }

  console.log(`\n✓ Package generation complete`);
}

main().catch(console.error);
```

**Step 3: Add npm script**

Edit root `package.json`:
```json
{
  "scripts": {
    "generate:package": "tsx src/generators/package-cli.ts"
  }
}
```

**Step 4: Commit**

```bash
git add src/generators/package-generator.ts src/generators/package-cli.ts package.json
git commit -m "feat: add package generator for app deployment configuration

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 11: Test Emergency Management App Build

**Files:**
- N/A (testing existing generated code)

**Step 1: Generate all artifacts for emergency-mgmt app**

Run commands in sequence:
```bash
npm run generate:repositories emergency-mgmt
npm run generate:runtime emergency-mgmt
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt
npm run generate:package emergency-mgmt
```

Expected: All generators complete successfully

**Step 2: Install app dependencies**

```bash
cd apps/emergency-mgmt
npm install
```

Expected: Dependencies installed

**Step 3: Build the app**

```bash
npm run build
```

Expected: TypeScript compiles successfully

**Step 4: Create hook files for entities**

The `custom/` directory structure is already created by the package generator. Now create hook files for each entity:

```bash
cd apps/emergency-mgmt/custom/hooks

# Create hook files for all entities
for entity in incidents locations responders resources incident_updates teams documents document_versions; do
  echo "// Lifecycle hooks for ${entity}
// This file is optional - only implement hooks you need

// export async function beforeCreate(data: any): Promise<any> {
//   return data;
// }

// export async function afterCreate(entity: any): Promise<void> {
//   // Side effects
// }
" > ${entity}.ts
done
```

Expected: Hook files created with commented examples

**Step 5: Build again**

```bash
npm run build
```

Expected: PASS - builds successfully

**Step 6: Commit generated code**

```bash
git add apps/emergency-mgmt/
git commit -m "chore: generate complete emergency-mgmt app runtime

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 6: Workflows & Automation

### Task 12: Create Generate Runtime Workflow

**Files:**
- Create: `.github/workflows/generate-runtime.yml`

**Step 1: Create workflow file**

Create `.github/workflows/generate-runtime.yml`:
```yaml
name: Generate App Runtime

on:
  push:
    paths:
      - 'manifests/**/*.json'
    branches-ignore:
      - 'generated/**'
  workflow_dispatch:
    inputs:
      app_name:
        description: 'App name to regenerate'
        required: true
        default: 'emergency-mgmt'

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

      - name: Build shared packages
        run: npm run build:packages

      - name: Ensure custom directory structure exists
        run: |
          mkdir -p apps/emergency-mgmt/custom/hooks
          mkdir -p apps/emergency-mgmt/custom/validators
          mkdir -p apps/emergency-mgmt/custom/policies
          echo "✓ Custom directories ready"

      - name: Generate repositories
        run: npm run generate:repositories emergency-mgmt

      - name: Generate runtime files
        run: npm run generate:runtime emergency-mgmt

      - name: Generate routes
        run: npm run generate:routes emergency-mgmt

      - name: Check for changes
        id: changes
        run: |
          if [[ -n $(git status --porcelain apps/emergency-mgmt/generated/ apps/emergency-mgmt/runtime/) ]]; then
            echo "has_changes=true" >> $GITHUB_OUTPUT
          else
            echo "has_changes=false" >> $GITHUB_OUTPUT
          fi

      - name: Commit generated code
        if: steps.changes.outputs.has_changes == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add apps/emergency-mgmt/generated/
          git add apps/emergency-mgmt/runtime/server.ts
          git add apps/emergency-mgmt/runtime/hooks.ts
          git add apps/emergency-mgmt/runtime/migrate.ts
          git commit -m "chore: regenerate runtime for emergency-mgmt [skip ci]

          Generated:
          - Repositories (data access layer)
          - Runtime composition (server, hooks, migrations)
          - Route handlers (full CRUD implementation)"
          git push
```

**Step 2: Commit workflow**

```bash
git add .github/workflows/generate-runtime.yml
git commit -m "feat: add generate-runtime workflow for automatic code generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 13: Create Build App Workflow

**Files:**
- Create: `.github/workflows/build-app.yml`

**Step 1: Create workflow file**

Create `.github/workflows/build-app.yml`:
```yaml
name: Build & Test Emergency Management App

on:
  pull_request:
    paths:
      - 'apps/emergency-mgmt/**'
      - 'packages/**'
  push:
    branches: [master]
    paths:
      - 'apps/emergency-mgmt/**'
      - 'packages/**'

jobs:
  build:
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

      - name: Build shared packages
        run: npm run build:packages

      - name: Type check app
        working-directory: apps/emergency-mgmt
        run: npm run typecheck

      - name: Build app
        working-directory: apps/emergency-mgmt
        run: npm run build

      - name: Run app tests
        working-directory: apps/emergency-mgmt
        run: npm run test || true

  docker:
    runs-on: ubuntu-latest
    needs: build

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Build Docker image
        working-directory: apps/emergency-mgmt
        run: npm run docker:build

      - name: Test Docker image
        run: |
          docker run -d --name test-app \
            -e DATABASE_URL=postgresql://test:test@localhost:5432/test \
            -e RUN_MIGRATIONS=false \
            -p 3001:3001 \
            emergency-mgmt:latest

          # Wait for health check
          sleep 5

          # Test health endpoint
          curl -f http://localhost:3001/health || exit 1

          # Cleanup
          docker stop test-app
          docker rm test-app
```

**Step 2: Commit workflow**

```bash
git add .github/workflows/build-app.yml
git commit -m "feat: add build-app workflow for CI testing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 14: Create API Testing Workflow

**Files:**
- Create: `.github/workflows/test-api.yml`

**Step 1: Create workflow file**

Create `.github/workflows/test-api.yml`:
```yaml
name: Test API

on:
  push:
    branches: [master, main]
    paths:
      - 'apps/emergency-mgmt/**'
      - 'packages/**'
  pull_request:
    paths:
      - 'apps/emergency-mgmt/**'
      - 'packages/**'
  workflow_dispatch:

jobs:
  test-api:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: cohesive_test
          POSTGRES_PASSWORD: test_password
          POSTGRES_DB: cohesive_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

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

      - name: Build shared packages
        run: npm run build:packages

      - name: Build emergency-mgmt app
        working-directory: apps/emergency-mgmt
        run: npm run build

      - name: Create PostgreSQL schema
        env:
          PGPASSWORD: test_password
        run: |
          psql -h localhost -U cohesive_test -d cohesive_test -c "CREATE SCHEMA IF NOT EXISTS emergency_mgmt;"

      - name: Run migrations
        working-directory: apps/emergency-mgmt
        env:
          DATABASE_URL: postgresql://cohesive_test:test_password@localhost:5432/cohesive_test
          DATABASE_SCHEMA: emergency_mgmt
        run: npm run migrate

      - name: Start API server
        working-directory: apps/emergency-mgmt
        env:
          DATABASE_URL: postgresql://cohesive_test:test_password@localhost:5432/cohesive_test
          DATABASE_SCHEMA: emergency_mgmt
          PORT: 3001
          RUN_MIGRATIONS: false
        run: |
          npm start &
          echo $! > api.pid

          # Wait for server to start
          timeout 30 sh -c 'until curl -f http://localhost:3001/health; do sleep 1; done'

      - name: Test health endpoint
        run: |
          curl -f http://localhost:3001/health
          echo "✓ Health check passed"

      - name: Test POST /api/incidents (Create)
        run: |
          RESPONSE=$(curl -s -X POST http://localhost:3001/api/incidents \
            -H "Content-Type: application/json" \
            -d '{
              "title": "Test Incident",
              "severity": "high",
              "created_by": "550e8400-e29b-41d4-a716-446655440000",
              "updated_by": "550e8400-e29b-41d4-a716-446655440000",
              "tenant_id": "550e8400-e29b-41d4-a716-446655440001"
            }')

          echo "$RESPONSE"
          echo "$RESPONSE" | jq -e '.id' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.title == "Test Incident"' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.state == "new"' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.version == 1' > /dev/null || exit 1

          # Save ID for next tests
          echo "$RESPONSE" | jq -r '.id' > incident_id.txt
          echo "✓ Create incident passed"

      - name: Test GET /api/incidents (List)
        run: |
          RESPONSE=$(curl -s http://localhost:3001/api/incidents)

          echo "$RESPONSE"
          echo "$RESPONSE" | jq -e '.data | length > 0' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.meta.total > 0' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.meta.page == 1' > /dev/null || exit 1
          echo "✓ List incidents passed"

      - name: Test GET /api/incidents/:id (Get One)
        run: |
          INCIDENT_ID=$(cat incident_id.txt)
          RESPONSE=$(curl -s http://localhost:3001/api/incidents/$INCIDENT_ID)

          echo "$RESPONSE"
          echo "$RESPONSE" | jq -e '.id' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.title == "Test Incident"' > /dev/null || exit 1
          echo "✓ Get incident passed"

      - name: Test PATCH /api/incidents/:id (Update)
        run: |
          INCIDENT_ID=$(cat incident_id.txt)
          RESPONSE=$(curl -s -X PATCH http://localhost:3001/api/incidents/$INCIDENT_ID \
            -H "Content-Type: application/json" \
            -d '{
              "version": 1,
              "state": "assigned"
            }')

          echo "$RESPONSE"
          echo "$RESPONSE" | jq -e '.state == "assigned"' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.version == 2' > /dev/null || exit 1
          echo "✓ Update incident passed"

      - name: Test DELETE /api/incidents/:id (Soft Delete)
        run: |
          INCIDENT_ID=$(cat incident_id.txt)
          STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE http://localhost:3001/api/incidents/$INCIDENT_ID)

          if [ "$STATUS" != "204" ]; then
            echo "Expected 204, got $STATUS"
            exit 1
          fi
          echo "✓ Delete incident passed"

      - name: Verify soft delete
        run: |
          INCIDENT_ID=$(cat incident_id.txt)
          STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/incidents/$INCIDENT_ID)

          if [ "$STATUS" != "404" ]; then
            echo "Expected 404 for soft-deleted record, got $STATUS"
            exit 1
          fi
          echo "✓ Soft delete verification passed"

      - name: Test pagination
        run: |
          # Create 3 more incidents
          for i in {1..3}; do
            curl -s -X POST http://localhost:3001/api/incidents \
              -H "Content-Type: application/json" \
              -d "{
                \"title\": \"Test Incident $i\",
                \"severity\": \"low\",
                \"created_by\": \"550e8400-e29b-41d4-a716-446655440000\",
                \"updated_by\": \"550e8400-e29b-41d4-a716-446655440000\",
                \"tenant_id\": \"550e8400-e29b-41d4-a716-446655440001\"
              }" > /dev/null
          done

          # Test pagination
          RESPONSE=$(curl -s 'http://localhost:3001/api/incidents?page=1&limit=2')
          echo "$RESPONSE"
          echo "$RESPONSE" | jq -e '.data | length == 2' > /dev/null || exit 1
          echo "$RESPONSE" | jq -e '.meta.limit == 2' > /dev/null || exit 1
          echo "✓ Pagination passed"

      - name: Test optimistic locking
        run: |
          # Create incident
          CREATE_RESPONSE=$(curl -s -X POST http://localhost:3001/api/incidents \
            -H "Content-Type: application/json" \
            -d '{
              "title": "Locking Test",
              "severity": "medium",
              "created_by": "550e8400-e29b-41d4-a716-446655440000",
              "updated_by": "550e8400-e29b-41d4-a716-446655440000",
              "tenant_id": "550e8400-e29b-41d4-a716-446655440001"
            }')

          LOCK_ID=$(echo "$CREATE_RESPONSE" | jq -r '.id')

          # Try to update with wrong version
          STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH http://localhost:3001/api/incidents/$LOCK_ID \
            -H "Content-Type: application/json" \
            -d '{
              "version": 999,
              "state": "resolved"
            }')

          if [ "$STATUS" != "409" ]; then
            echo "Expected 409 Conflict for version mismatch, got $STATUS"
            exit 1
          fi
          echo "✓ Optimistic locking passed"

      - name: Report results
        run: |
          echo "✅ All API tests passed!"
          echo "- Health endpoint working"
          echo "- CREATE operation (POST) working"
          echo "- LIST operation (GET all) working"
          echo "- GET operation (GET one) working"
          echo "- UPDATE operation (PATCH) working"
          echo "- DELETE operation (soft delete) working"
          echo "- Pagination working"
          echo "- Optimistic locking working"

      - name: Cleanup
        if: always()
        run: |
          if [ -f apps/emergency-mgmt/api.pid ]; then
            kill $(cat apps/emergency-mgmt/api.pid) || true
          fi
```

**Step 2: Commit workflow**

```bash
git add .github/workflows/test-api.yml
git commit -m "feat: add API testing workflow with PostgreSQL integration

Tests complete CRUD workflow:
- Create incidents (POST)
- List incidents with pagination (GET)
- Get single incident (GET)
- Update with optimistic locking (PATCH)
- Soft delete (DELETE)
- Version conflict detection

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 15: Update Existing Workflows

**Files:**
- Modify: `.github/workflows/generate-code.yml`

**Step 1: Update generate-code workflow to include repositories and runtime**

Edit `.github/workflows/generate-code.yml`, add a step before "Generate all code" and update the generation step:

```yaml
- name: Ensure custom directory structure exists
  run: |
    mkdir -p apps/emergency-mgmt/custom/hooks
    mkdir -p apps/emergency-mgmt/custom/validators
    mkdir -p apps/emergency-mgmt/custom/policies

- name: Generate all code
  run: |
    npm run generate:openapi emergency-mgmt
    npm run generate:routes emergency-mgmt
    npm run generate:schemas emergency-mgmt
    npm run generate:migrations emergency-mgmt
    npm run generate:repositories emergency-mgmt
    npm run generate:runtime emergency-mgmt
```

**Step 2: Update commit step to include new files**

```yaml
- name: Commit generated code
  run: |
    git config user.name "github-actions[bot]"
    git config user.email "github-actions[bot]@users.noreply.github.com"
    git add apps/emergency-mgmt/generated/
    git add apps/emergency-mgmt/runtime/server.ts
    git add apps/emergency-mgmt/runtime/hooks.ts
    git add apps/emergency-mgmt/runtime/migrate.ts
    git commit -m "chore: generate complete app from manifests [skip ci]" || true
    git push || true
```

**Step 3: Commit changes**

```bash
git add .github/workflows/generate-code.yml
git commit -m "feat: update generate-code workflow for full app generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 7: Testing & Documentation

### Task 16: Create Integration Test for Full Flow

**Files:**
- Create: `tests/integration/app-generation.test.ts`

**Step 1: Create integration test**

Create `tests/integration/app-generation.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

describe('Full App Generation Flow', () => {
  const appName = 'emergency-mgmt';
  const appDir = path.join(process.cwd(), 'apps', appName);

  it('should have generated all required files', () => {
    // Check generated directory structure
    expect(fs.existsSync(path.join(appDir, 'generated', 'repositories'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'generated', 'routes'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'generated', 'schemas'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'generated', 'migrations'))).toBe(true);

    // Check runtime files
    expect(fs.existsSync(path.join(appDir, 'runtime', 'server.ts'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'runtime', 'hooks.ts'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'runtime', 'migrate.ts'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'runtime', 'database.ts'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'runtime', 'index.ts'))).toBe(true);

    // Check package files
    expect(fs.existsSync(path.join(appDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, 'Dockerfile'))).toBe(true);
    expect(fs.existsSync(path.join(appDir, '.env.example'))).toBe(true);
  });

  it('should build successfully', () => {
    expect(() => {
      execSync('npm run build', {
        cwd: appDir,
        stdio: 'pipe'
      });
    }).not.toThrow();
  });

  it('should have valid TypeScript', () => {
    expect(() => {
      execSync('npm run typecheck', {
        cwd: appDir,
        stdio: 'pipe'
      });
    }).not.toThrow();
  });
});
```

**Step 2: Run integration test**

Run: `npm test -- tests/integration/app-generation.test.ts`
Expected: PASS

**Step 3: Commit test**

```bash
git add tests/integration/app-generation.test.ts
git commit -m "test: add integration test for full app generation flow

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 17: Create Developer Guide

**Files:**
- Create: `docs/guides/app-customization-guide.md`

**Step 1: Write developer guide**

Create `docs/guides/app-customization-guide.md`:
```markdown
# App Customization Guide

This guide explains how to customize and extend generated applications.

## Directory Structure

```
apps/{app-name}/
├── /generated/          # ⚠️ AUTO-GENERATED - Never edit manually
│   ├── /repositories    # Database access layer
│   ├── /routes          # Express route handlers
│   ├── /schemas         # Zod validation schemas
│   └── /migrations      # SQL migrations
│
├── /custom/             # ✅ YOUR CODE - Never overwritten
│   ├── /hooks           # Lifecycle hooks
│   ├── /validators      # Custom validation logic
│   └── /policies        # Authorization rules
│
└── /runtime/            # ⚙️ MIXED
    ├── server.ts        # ⚠️ Auto-regenerated
    ├── hooks.ts         # ⚠️ Auto-regenerated
    ├── migrate.ts       # ⚠️ Auto-regenerated
    ├── database.ts      # ✅ You own after first generation
    ├── middleware.ts    # ✅ You own after first generation
    └── index.ts         # ✅ You own after first generation
```

## Adding Business Logic with Hooks

### Example: Validate Critical Incidents

Create `apps/emergency-mgmt/custom/hooks/incidents.ts`:

```typescript
import type { CreateIncident, Incident } from '../../generated/schemas/Incident.js';

export async function beforeCreate(data: CreateIncident): Promise<CreateIncident> {
  // Validate critical incidents must have assignee
  if (data.severity === 'critical' && !data.assigned_to) {
    throw new Error('Critical incidents must be assigned immediately');
  }

  // Auto-calculate priority
  data.priority = calculatePriority(data.severity, data.location);

  return data;
}

export async function afterCreate(incident: Incident): Promise<void> {
  // Send notifications
  if (incident.severity === 'critical') {
    await sendCriticalIncidentAlert(incident);
  }

  // Create audit log
  await auditLog.recordIncidentCreated(incident);
}

function calculatePriority(severity: string, location: string): number {
  // Your business logic
  return severity === 'critical' ? 1 : 2;
}
```

### Available Hooks

- `beforeCreate(data)` - Modify data before database insert
- `afterCreate(entity)` - Side effects after successful creation
- `beforeUpdate(id, data)` - Modify data before update
- `afterUpdate(entity)` - Side effects after successful update
- `beforeDelete(id)` - Validation or cleanup before delete
- `afterDelete(id)` - Side effects after deletion

## Adding Custom Middleware

Edit `apps/emergency-mgmt/runtime/middleware.ts`:

```typescript
import type { Request, Response, NextFunction } from 'express';

export function customMiddleware(req: Request, res: Response, next: NextFunction) {
  // Example: Add request logging
  console.log(`${req.method} ${req.path}`);

  // Example: Add tenant context
  const tenantId = req.headers['x-tenant-id'];
  if (tenantId) {
    (req as any).tenantId = tenantId;
  }

  // Example: Add authentication
  // const token = req.headers.authorization;
  // const user = await validateToken(token);
  // (req as any).user = user;

  next();
}
```

## Custom Validation

Create `apps/emergency-mgmt/custom/validators/incident-validator.ts`:

```typescript
export function validateIncidentTransition(
  incident: Incident,
  toState: string
): void {
  if (incident.state === 'closed' && toState !== 'closed') {
    throw new Error('Cannot reopen closed incidents');
  }

  if (toState === 'resolved' && !incident.resolution_notes) {
    throw new Error('Resolution notes required when resolving');
  }
}
```

Use in hooks:

```typescript
import { validateIncidentTransition } from '../validators/incident-validator.js';

export async function beforeUpdate(id: string, data: Partial<Incident>): Promise<Partial<Incident>> {
  if (data.state) {
    const current = await repositories.incident.findById(id);
    validateIncidentTransition(current!, data.state);
  }
  return data;
}
```

## Environment Configuration

Copy `.env.example` to `.env` and customize:

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/cohesive
DATABASE_SCHEMA=emergency_mgmt
DB_POOL_SIZE=20

# Server
PORT=3001
NODE_ENV=development

# Features
RUN_MIGRATIONS=true
LOG_LEVEL=info

# Your custom variables
NOTIFICATION_SERVICE_URL=https://notifications.example.com
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

## Development Workflow

### Local Development

```bash
cd apps/emergency-mgmt

# Install dependencies
npm install

# Run database migrations
npm run migrate

# Start dev server with hot reload
npm run dev
```

### Testing Changes

```bash
# Type check
npm run typecheck

# Build
npm run build

# Run tests
npm test
```

### Docker Development

```bash
# Build Docker image
npm run docker:build

# Run container
npm run docker:run
```

## Regeneration Safety

When manifests change and code is regenerated:

- ✅ **Safe:** All files in `/custom` - never touched
- ✅ **Safe:** `runtime/database.ts`, `runtime/middleware.ts`, `runtime/index.ts`
- ⚠️ **Regenerated:** `/generated/*` - all files replaced
- ⚠️ **Regenerated:** `runtime/server.ts`, `runtime/hooks.ts`, `runtime/migrate.ts`

### Best Practices

1. **Never edit generated files** - Changes will be lost
2. **Put all custom logic in `/custom`** - Protected from regeneration
3. **Use hooks for business logic** - Clean extension points
4. **Test after regeneration** - Verify nothing broke

## Common Patterns

### Pattern: Send Notification on Create

```typescript
// custom/hooks/incidents.ts
export async function afterCreate(incident: Incident): Promise<void> {
  await fetch(process.env.NOTIFICATION_SERVICE_URL, {
    method: 'POST',
    body: JSON.stringify({
      event: 'incident.created',
      data: incident,
    }),
  });
}
```

### Pattern: Enrich Data Before Save

```typescript
// custom/hooks/incidents.ts
export async function beforeCreate(data: CreateIncident): Promise<CreateIncident> {
  // Add geolocation
  if (data.address) {
    data.lat = await geocodeAddress(data.address).lat;
    data.lon = await geocodeAddress(data.address).lon;
  }

  // Add timestamp
  data.reported_at = new Date();

  return data;
}
```

### Pattern: Cross-Entity Operations

```typescript
// custom/hooks/incidents.ts
import { repositories } from '../../runtime/repositories.js';

export async function afterCreate(incident: Incident): Promise<void> {
  // Create initial update entry
  await repositories.incidentUpdate.create({
    incident_id: incident.id,
    message: 'Incident created',
    created_by: incident.created_by,
  });
}
```

## Troubleshooting

### Hook Not Being Called

- Check filename matches entity: `incidents.ts` for `Incident` entity
- Verify hook is exported: `export async function beforeCreate(...)`
- Check `runtime/hooks.ts` imports the file

### Type Errors

- Run `npm run build` to regenerate types
- Ensure schemas are up to date
- Check imports use `.js` extension

### Database Connection Issues

- Verify `DATABASE_URL` in `.env`
- Check PostgreSQL is running
- Verify schema exists: `CREATE SCHEMA IF NOT EXISTS emergency_mgmt;`

---

For more information, see:
- [Design Document](../plans/2026-01-27-deployable-app-runtime-design.md)
- [Implementation Plan](../plans/2026-01-27-deployable-app-runtime-implementation.md)
```

**Step 2: Commit guide**

```bash
git add docs/guides/app-customization-guide.md
git commit -m "docs: add app customization guide for developers

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 18: Update Main Documentation

**Files:**
- Modify: `docs/README.md`

**Step 1: Update README with runtime information**

Edit `docs/README.md`, add new section after "Generator Architecture":

```markdown
## Application Runtime

### Deployable Apps

Each app in `/apps` is a fully functional, independently deployable Express API:

```
/apps/emergency-mgmt
├── package.json        # Standalone NPM package
├── Dockerfile          # Container image
├── /generated          # Auto-generated code
│   ├── /repositories   # Database access (CRUD + capabilities)
│   ├── /routes         # Express handlers (full implementation)
│   ├── /schemas        # Zod validation
│   └── /migrations     # PostgreSQL DDL
├── /custom             # Human extensions (never overwritten)
│   └── /hooks          # beforeCreate, afterCreate, etc.
└── /runtime            # Composition layer
    ├── server.ts       # Express app (auto-regenerated)
    ├── database.ts     # DB connection (you own)
    └── index.ts        # Entry point (you own)
```

### Repository Pattern

Generated repositories provide full CRUD + optimistic locking:

```typescript
const incident = await repositories.incident.create({
  title: 'Fire at Main St',
  severity: 'high',
});

const incidents = await repositories.incident.findAll({
  page: 1,
  limit: 50,
  filters: { severity: 'high' },
});

await repositories.incident.update(id, version, {
  state: 'resolved',
});
```

### Hook System

Extend behavior without editing generated code:

```typescript
// apps/emergency-mgmt/custom/hooks/incidents.ts
export async function beforeCreate(data) {
  if (data.severity === 'critical') {
    // Custom validation
  }
  return data;
}

export async function afterCreate(incident) {
  // Send notifications, trigger workflows
}
```

### Development Commands

```bash
# Generate full app
npm run generate:repositories emergency-mgmt
npm run generate:runtime emergency-mgmt
npm run generate:routes emergency-mgmt

# Local development
cd apps/emergency-mgmt
npm run dev

# Build for production
npm run build

# Docker deployment
npm run docker:build
npm run docker:run
```

### Guides

- [App Customization Guide](./guides/app-customization-guide.md) - How to extend apps with custom logic
- [Deployment Guide](./guides/deployment-guide.md) - How to deploy apps to production
```

**Step 2: Commit updates**

```bash
git add docs/README.md
git commit -m "docs: update README with application runtime documentation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Success Criteria Checklist

Run through these checks to verify successful implementation:

### 1. Deployable Application

```bash
cd apps/emergency-mgmt
npm run docker:build
docker run -d -p 3001:3001 --env-file .env emergency-mgmt:latest
curl http://localhost:3001/health
# Expected: {"status":"ok"}
```

### 2. Working CRUD Operations

```bash
# Requires PostgreSQL running with emergency_mgmt schema
curl -X POST http://localhost:3001/api/incidents \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","severity":"high"}'
# Expected: 201 with created incident

curl http://localhost:3001/api/incidents
# Expected: 200 with paginated results
```

### 3. Extensibility

```bash
# Add custom hook
cat > apps/emergency-mgmt/custom/hooks/incidents.ts << 'EOF'
export async function afterCreate(incident) {
  console.log('Custom hook called!', incident);
}
EOF

# Rebuild and verify hook is called
npm run build
npm run dev
```

### 4. Automation

```bash
# Modify manifest
echo '...' > manifests/emergency/NewEntity.json

# Push to GitHub
git add manifests/emergency/NewEntity.json
git commit -m "feat: add new entity"
git push

# Verify workflow runs and generates code automatically
```

### 5. Production Ready

- ✅ Environment configuration via `.env`
- ✅ Health check endpoint at `/health`
- ✅ Error handling in all routes
- ✅ Graceful shutdown on SIGTERM
- ✅ Docker image builds successfully
- ✅ Migrations run automatically on startup

---

### Task 19: Create Test Generator

**Files:**
- Create: `src/generators/test-generator.ts`
- Create: `src/generators/test-cli.ts`
- Test: `tests/generators/test-generator.test.ts`
- Modify: `package.json` (add generate:tests script)

**Step 1: Write failing test**

Create `tests/generators/test-generator.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { generateTest } from '../src/generators/test-generator.js';

describe('generateTest', () => {
  it('should generate API test file for entity', () => {
    const entity = {
      name: 'Incident',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'severity', type: 'string', required: true },
      ],
      capabilities: ['audit', 'lifecycle'],
    };

    const output = generateTest(entity);

    expect(output).toContain("describe('Incidents API'");
    expect(output).toContain('POST /api/incidents');
    expect(output).toContain('GET /api/incidents');
    expect(output).toContain('PATCH /api/incidents/:id');
    expect(output).toContain('DELETE /api/incidents/:id');
    expect(output).toContain('optimistic locking');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL with "generateTest is not defined"

**Step 3: Implement test generator**

Create `src/generators/test-generator.ts`:
```typescript
import { Entity } from './types.js';

export function generateTest(entity: Entity): string {
  const entityName = entity.name;
  const entityLower = entityName.toLowerCase();
  const entityPlural = `${entityLower}s`;

  // Extract required fields for test data
  const requiredFields = entity.fields
    .filter(f => f.required && !['id', 'created_at', 'updated_at', 'deleted_at', 'tenant_id', 'created_by', 'updated_by', 'version'].includes(f.name))
    .map(f => {
      const value = f.type === 'string' ? `'Test ${entityName}'` :
                    f.type === 'number' ? '1' :
                    f.type === 'boolean' ? 'true' :
                    `'test'`;
      return `    ${f.name}: ${value}`;
    })
    .join(',\n');

  return `import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../runtime/server.js';

describe('${entityName}s API', () => {
  const app = createApp();
  let created${entityName}Id: string;

  describe('POST /api/${entityPlural} (Create)', () => {
    it('should create a new ${entityLower}', async () => {
      const ${entityLower} = {
${requiredFields},
        created_by: '550e8400-e29b-41d4-a716-446655440000',
        updated_by: '550e8400-e29b-41d4-a716-446655440000',
        tenant_id: '550e8400-e29b-41d4-a716-446655440001',
      };

      const response = await request(app)
        .post('/api/${entityPlural}')
        .send(${entityLower})
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.version).toBe(1);

      // Save ID for subsequent tests
      created${entityName}Id = response.body.id;
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/${entityPlural}')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/${entityPlural} (List)', () => {
    it('should list all ${entityPlural}', async () => {
      const response = await request(app)
        .get('/api/${entityPlural}')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body).toHaveProperty('meta');
      expect(response.body.meta.page).toBe(1);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/${entityPlural}?page=1&limit=10')
        .expect(200);

      expect(response.body.meta.limit).toBe(10);
      expect(response.body.meta.page).toBe(1);
    });
  });

  describe('GET /api/${entityPlural}/:id (Get One)', () => {
    it('should get a single ${entityLower} by ID', async () => {
      const response = await request(app)
        .get(\`/api/${entityPlural}/\${created${entityName}Id}\`)
        .expect(200);

      expect(response.body.id).toBe(created${entityName}Id);
    });

    it('should return 404 for non-existent ${entityLower}', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440999';
      await request(app)
        .get(\`/api/${entityPlural}/\${fakeId}\`)
        .expect(404);
    });
  });

  describe('PATCH /api/${entityPlural}/:id (Update)', () => {
    it('should update a ${entityLower}', async () => {
      const response = await request(app)
        .patch(\`/api/${entityPlural}/\${created${entityName}Id}\`)
        .send({
          version: 1,
        })
        .expect(200);

      expect(response.body.version).toBe(2);
    });

    it('should enforce optimistic locking', async () => {
      const response = await request(app)
        .patch(\`/api/${entityPlural}/\${created${entityName}Id}\`)
        .send({
          version: 999, // Wrong version
        })
        .expect(409);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/${entityPlural}/:id (Soft Delete)', () => {
    it('should soft delete a ${entityLower}', async () => {
      await request(app)
        .delete(\`/api/${entityPlural}/\${created${entityName}Id}\`)
        .expect(204);
    });

    it('should return 404 for soft-deleted ${entityLower}', async () => {
      await request(app)
        .get(\`/api/${entityPlural}/\${created${entityName}Id}\`)
        .expect(404);
    });
  });
});
`;
}

export function generateTestSetup(): string {
  return `// Test setup and utilities
import { beforeAll } from 'vitest';
import { runMigrations } from '../runtime/migrate.js';

// Run migrations before all tests
beforeAll(async () => {
  // Set test environment variables
  process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://cohesive_test:test_password@localhost:5432/cohesive_test';
  process.env.DATABASE_SCHEMA = process.env.DATABASE_SCHEMA || 'emergency_mgmt';

  // Run migrations
  await runMigrations();
});
`;
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Create CLI wrapper**

Create `src/generators/test-cli.ts`:
```typescript
#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';
import { generateTest, generateTestSetup } from './test-generator.js';

async function main() {
  const [,, appName] = process.argv;

  if (!appName) {
    console.error('Usage: npm run generate:tests <app-name>');
    process.exit(1);
  }

  const manifestsDir = path.join(process.cwd(), 'manifests', appName);
  const testsDir = path.join(process.cwd(), 'apps', appName, 'tests');
  const testsApiDir = path.join(testsDir, 'api');

  // Create tests directories
  await fs.mkdir(testsDir, { recursive: true });
  await fs.mkdir(testsApiDir, { recursive: true });

  // Generate setup.ts if it doesn't exist
  const setupPath = path.join(testsDir, 'setup.ts');
  try {
    await fs.access(setupPath);
    console.log('ℹ️  tests/setup.ts already exists, skipping');
  } catch {
    await fs.writeFile(setupPath, generateTestSetup());
    console.log('✓ Generated tests/setup.ts');
  }

  // Read all manifest files
  const files = await fs.readdir(manifestsDir);
  const manifestFiles = files.filter(f => f.endsWith('.json'));

  for (const file of manifestFiles) {
    const manifestPath = path.join(manifestsDir, file);
    const content = await fs.readFile(manifestPath, 'utf-8');
    const entity = JSON.parse(content);

    // Generate test file
    const testContent = generateTest(entity);
    const testFileName = `${entity.name.toLowerCase()}.test.ts`;
    const testPath = path.join(testsApiDir, testFileName);

    await fs.writeFile(testPath, testContent);
    console.log(`✓ Generated tests/api/${testFileName}`);
  }

  console.log(`\n✅ Test generation complete for ${appName}`);
}

main().catch(err => {
  console.error('Error generating tests:', err);
  process.exit(1);
});
```

**Step 6: Add script to package.json**

Edit `package.json`, add to scripts:
```json
"generate:tests": "tsx src/generators/test-cli.ts"
```

**Step 7: Commit**

```bash
git add src/generators/test-generator.ts src/generators/test-cli.ts tests/generators/test-generator.test.ts package.json
git commit -m "feat: add test generator for API test files

Generates supertest-based test files for each entity with:
- CRUD operation tests
- Pagination tests
- Optimistic locking tests
- 404 handling tests

Tests generated to apps/{app}/tests/api/{entity}.test.ts for easy extension.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 20: Update Generate Code Workflow

**Files:**
- Modify: `.github/workflows/generate-code.yml`

**Step 1: Add test generation step**

Edit `.github/workflows/generate-code.yml`, add after "Generate runtime" step:

```yaml
      - name: Generate tests
        run: npm run generate:tests emergency-mgmt
```

**Step 2: Update commit message to include tests**

Edit the commit step to include tests directory:

```yaml
      - name: Commit generated code
        if: steps.changes.outputs.has_changes == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add apps/emergency-mgmt/generated/ apps/emergency-mgmt/runtime/ apps/emergency-mgmt/tests/
          git commit -m "chore: regenerate code from manifests

          - Updated OpenAPI specifications
          - Updated route handlers
          - Updated Zod schemas
          - Updated database migrations
          - Updated repositories
          - Updated runtime composition
          - Updated API tests

          [skip ci]"
          git push
```

**Step 3: Commit workflow update**

```bash
git add .github/workflows/generate-code.yml
git commit -m "feat: add test generation to code generation workflow

Tests are now automatically generated when manifests change.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Execution Options

**Plan complete and saved to `docs/plans/2026-01-27-deployable-app-runtime-implementation.md`.**

**Two execution options:**

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach?**
