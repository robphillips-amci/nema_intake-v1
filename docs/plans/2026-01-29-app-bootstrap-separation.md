# App Bootstrap Separation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Separate app initialization (one-time bootstrap) from entity code generation (repeatable) to fix architectural confusion.

**Architecture:** Two-phase system - (1) `init-app` command copies templates + generates smart runtime files, (2) Entity generators only write to `generated/` folder and never touch bootstrap files.

**Tech Stack:** TypeScript, Node.js fs operations, template files, existing generator architecture

---

## Task 1: Create Bootstrap Templates Directory

**Files:**
- Create: `templates/app-bootstrap/index.html`
- Create: `templates/app-bootstrap/.env.example`
- Create: `templates/app-bootstrap/tsconfig.api.json`
- Create: `templates/app-bootstrap/tsconfig.ui.json`
- Create: `templates/app-bootstrap/vite.config.ts.template`
- Create: `templates/app-bootstrap/package.json.template`
- Create: `templates/app-bootstrap/runtime/.gitkeep`

**Step 1: Copy index.html from emergency-mgmt**

```bash
mkdir -p templates/app-bootstrap/runtime
cp apps/emergency-mgmt/index.html templates/app-bootstrap/
```

**Step 2: Copy .env.example**

```bash
cp apps/emergency-mgmt/.env.example templates/app-bootstrap/
```

**Step 3: Copy tsconfig files**

```bash
cp apps/emergency-mgmt/tsconfig.api.json templates/app-bootstrap/
cp apps/emergency-mgmt/tsconfig.ui.json templates/app-bootstrap/
```

**Step 4: Copy vite.config.ts as template**

```bash
cp apps/emergency-mgmt/vite.config.ts templates/app-bootstrap/vite.config.ts.template
```

**Step 5: Copy package.json as template**

```bash
cp apps/emergency-mgmt/package.json templates/app-bootstrap/package.json.template
```

**Step 6: Add placeholder for app name in package.json.template**

Edit `templates/app-bootstrap/package.json.template`:
```json
{
  "name": "{{APP_NAME}}",
  "version": "1.0.0",
  ...
}
```

**Step 7: Create runtime/.gitkeep**

```bash
touch templates/app-bootstrap/runtime/.gitkeep
```

**Step 8: Commit**

```bash
git add templates/
git commit -m "feat: add bootstrap templates for app initialization

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Create BootstrapGenerator Class

**Files:**
- Create: `src/generators/bootstrap/BootstrapGenerator.ts`
- Create: `tests/generators/bootstrap-generator.test.ts`

**Step 1: Write failing test for BootstrapGenerator constructor**

Create `tests/generators/bootstrap-generator.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { BootstrapGenerator } from '../src/generators/bootstrap/BootstrapGenerator.js';
import type { EntityManifest } from '../src/types/manifest.js';

describe('BootstrapGenerator', () => {
  it('should initialize with manifests array', () => {
    const manifests: EntityManifest[] = [];
    const generator = new BootstrapGenerator(manifests);
    expect(generator).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: FAIL with "Cannot find module"

**Step 3: Create minimal BootstrapGenerator class**

Create `src/generators/bootstrap/BootstrapGenerator.ts`:
```typescript
import type { EntityManifest } from '../../types/manifest.js';
import type { GeneratedFile } from '../types.js';

export class BootstrapGenerator {
  constructor(private manifests: EntityManifest[]) {}

  generateRuntimeFiles(): GeneratedFile[] {
    return [];
  }
}
```

**Step 4: Run test to verify it passes**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/bootstrap/BootstrapGenerator.ts tests/generators/bootstrap-generator.test.ts
git commit -m "feat: add BootstrapGenerator skeleton

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Implement start.ts Generation

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts`
- Modify: `tests/generators/bootstrap-generator.test.ts`

**Step 1: Write failing test for start.ts generation**

Add to `tests/generators/bootstrap-generator.test.ts`:
```typescript
it('should generate start.ts with unified server', () => {
  const generator = new BootstrapGenerator([]);
  const files = generator.generateRuntimeFiles();
  const startFile = files.find(f => f.filename === 'start.ts');

  expect(startFile).toBeDefined();
  expect(startFile?.content).toContain('createApp');
  expect(startFile?.content).toContain('runMigrations');
  expect(startFile?.content).toContain('vite');
});
```

**Step 2: Run test to verify it fails**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: FAIL with "Expected startFile to be defined"

**Step 3: Implement generateStartFile method**

Add to `src/generators/bootstrap/BootstrapGenerator.ts`:
```typescript
private generateStartFile(): string {
  return `// ✅ GENERATED ONCE - You own this file
// Unified server startup - serves both API and Frontend

import { createApp } from './server.js';
import { runMigrations } from './migrate.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function startUnifiedServer() {
  const isDev = process.env.NODE_ENV !== 'production';
  const port = parseInt(process.env.PORT || '3000');

  // Run migrations if enabled
  if (process.env.RUN_MIGRATIONS !== 'false' && !isDev) {
    await runMigrations();
  }

  const app = createApp();

  if (isDev) {
    // Development: Use Vite dev server
    const { createServer } = await import('vite');

    const vite = await createServer({
      root: join(__dirname, '..'),
      server: {
        middlewareMode: true,
        hmr: {
          protocol: 'ws',
          host: 'localhost',
          port: port + 1,
        },
      },
      appType: 'spa',
    });

    app.use(vite.middlewares);
    console.log(\`\\n🚀 Development Server Starting...\\n\`);
  } else {
    // Production: Serve static files
    const express = await import('express');
    const distPath = join(__dirname, '../dist/web');

    app.use(express.static(distPath));

    // SPA fallback
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api') && !req.path.startsWith('/health')) {
        res.sendFile(join(distPath, 'index.html'));
      }
    });

    console.log(\`\\n🚀 Production Server Starting...\\n\`);
  }

  app.listen(port, () => {
    console.log(\`✅ Server running on http://localhost:\${port}\`);
    console.log(\`\\n📍 Available endpoints:\`);
    console.log(\`   • Frontend:    http://localhost:\${port}\`);
    console.log(\`   • API:         http://localhost:\${port}/api\`);
    console.log(\`   • Health:      http://localhost:\${port}/health\`);
    console.log(\`\\n👉 Open http://localhost:\${port} in your browser\\n\`);
  });
}

startUnifiedServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
`;
}

generateRuntimeFiles(): GeneratedFile[] {
  return [
    { filename: 'start.ts', content: this.generateStartFile() },
  ];
}
```

**Step 4: Run test to verify it passes**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/bootstrap/BootstrapGenerator.ts tests/generators/bootstrap-generator.test.ts
git commit -m "feat: implement start.ts generation in BootstrapGenerator

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Implement server.ts Generation with Dynamic Routes

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts`
- Modify: `tests/generators/bootstrap-generator.test.ts`

**Step 1: Write failing test for server.ts generation**

Add to `tests/generators/bootstrap-generator.test.ts`:
```typescript
it('should generate server.ts with dynamic route loading', () => {
  const generator = new BootstrapGenerator([]);
  const files = generator.generateRuntimeFiles();
  const serverFile = files.find(f => f.filename === 'server.ts');

  expect(serverFile).toBeDefined();
  expect(serverFile?.content).toContain('createApp');
  expect(serverFile?.content).toContain('readdirSync');
  expect(serverFile?.content).toContain('generated/api/routes');
});
```

**Step 2: Run test to verify it fails**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: FAIL

**Step 3: Implement generateServerFile method**

Add to `src/generators/bootstrap/BootstrapGenerator.ts`:
```typescript
private generateServerFile(): string {
  return `// ✅ GENERATED ONCE - You own this file
import express from 'express';
import cors from 'cors';
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { errorHandler, requestContextMiddleware } from './middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function createApp() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(requestContextMiddleware);

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'healthy' });
  });

  // Dynamic route registration
  const routesDir = join(__dirname, '../generated/api/routes');
  const routeFiles = readdirSync(routesDir)
    .filter(f => f.endsWith('.js'))
    .sort();

  for (const file of routeFiles) {
    const route = await import(join(routesDir, file));
    app.use('/api', route.default);
  }

  // Error handling
  app.use(errorHandler);

  return app;
}
`;
}

generateRuntimeFiles(): GeneratedFile[] {
  return [
    { filename: 'start.ts', content: this.generateStartFile() },
    { filename: 'server.ts', content: this.generateServerFile() },
  ];
}
```

**Step 4: Run test to verify it passes**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/bootstrap/BootstrapGenerator.ts tests/generators/bootstrap-generator.test.ts
git commit -m "feat: implement server.ts generation with dynamic route loading

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Implement migrate.ts Generation with Dynamic Migrations

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts`
- Modify: `tests/generators/bootstrap-generator.test.ts`

**Step 1: Write failing test for migrate.ts generation**

Add to `tests/generators/bootstrap-generator.test.ts`:
```typescript
it('should generate migrate.ts with dynamic migration loading', () => {
  const generator = new BootstrapGenerator([]);
  const files = generator.generateRuntimeFiles();
  const migrateFile = files.find(f => f.filename === 'migrate.ts');

  expect(migrateFile).toBeDefined();
  expect(migrateFile?.content).toContain('runMigrations');
  expect(migrateFile?.content).toContain('readdirSync');
  expect(migrateFile?.content).toContain('generated/api/migrations');
});
```

**Step 2: Run test to verify it fails**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: FAIL

**Step 3: Implement generateMigrateFile method**

Add to `src/generators/bootstrap/BootstrapGenerator.ts`:
```typescript
private generateMigrateFile(): string {
  return `// ✅ GENERATED ONCE - You own this file
import { createPool } from './database.js';
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function runMigration(pool: any, schema: string, migration: { id: string; sql: string }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if migration already ran
    const check = await client.query(
      \`SELECT id FROM \${schema}.migrations WHERE id = $1\`,
      [migration.id]
    );

    if (check.rows.length > 0) {
      console.log(\`⏭️  Skipping \${migration.id} (already applied)\`);
      await client.query('COMMIT');
      return;
    }

    // Run migration
    await client.query(migration.sql);

    // Record migration
    await client.query(
      \`INSERT INTO \${schema}.migrations (id, applied_at) VALUES ($1, NOW())\`,
      [migration.id]
    );

    await client.query('COMMIT');
    console.log(\`✅ Applied \${migration.id}\`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function runMigrations() {
  const pool = createPool();
  const schema = process.env.DB_SCHEMA || 'public';

  console.log('Running migrations...');

  // Ensure migrations table exists
  await pool.query(\`
    CREATE TABLE IF NOT EXISTS \${schema}.migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL
    );
  \`);

  // Load all migration files dynamically
  const migrationsDir = join(__dirname, '../generated/api/migrations');
  const migrationFiles = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of migrationFiles) {
    const sql = await readFile(join(migrationsDir, file), 'utf-8');
    await runMigration(pool, schema, {
      id: file.replace('.sql', ''),
      sql
    });
  }

  console.log('✅ All migrations complete');
  await pool.end();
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

generateRuntimeFiles(): GeneratedFile[] {
  return [
    { filename: 'start.ts', content: this.generateStartFile() },
    { filename: 'server.ts', content: this.generateServerFile() },
    { filename: 'migrate.ts', content: this.generateMigrateFile() },
  ];
}
```

**Step 4: Run test to verify it passes**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/bootstrap/BootstrapGenerator.ts tests/generators/bootstrap-generator.test.ts
git commit -m "feat: implement migrate.ts generation with dynamic migration loading

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Implement Remaining Runtime Files

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts`
- Modify: `tests/generators/bootstrap-generator.test.ts`

**Step 1: Write failing test for database.ts, middleware.ts, hooks.ts**

Add to `tests/generators/bootstrap-generator.test.ts`:
```typescript
it('should generate database.ts with connection pool', () => {
  const generator = new BootstrapGenerator([]);
  const files = generator.generateRuntimeFiles();
  const dbFile = files.find(f => f.filename === 'database.ts');

  expect(dbFile).toBeDefined();
  expect(dbFile?.content).toContain('createPool');
  expect(dbFile?.content).toContain('pg');
});

it('should generate middleware.ts with error handling', () => {
  const generator = new BootstrapGenerator([]);
  const files = generator.generateRuntimeFiles();
  const middlewareFile = files.find(f => f.filename === 'middleware.ts');

  expect(middlewareFile).toBeDefined();
  expect(middlewareFile?.content).toContain('errorHandler');
  expect(middlewareFile?.content).toContain('requestContextMiddleware');
});

it('should generate hooks.ts with hook registry', () => {
  const generator = new BootstrapGenerator([]);
  const files = generator.generateRuntimeFiles();
  const hooksFile = files.find(f => f.filename === 'hooks.ts');

  expect(hooksFile).toBeDefined();
  expect(hooksFile?.content).toContain('loadHooks');
});
```

**Step 2: Run test to verify it fails**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: FAIL

**Step 3: Implement generation methods for remaining files**

Add to `src/generators/bootstrap/BootstrapGenerator.ts`:
```typescript
private generateDatabaseFile(): string {
  return `// ✅ GENERATED ONCE - You own this file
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
`;
}

private generateMiddlewareFile(): string {
  return `// ✅ GENERATED ONCE - You own this file
import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction) {
  req.context = {
    requestId: uuidv4(),
    userId: req.headers['x-user-id'] as string || 'anonymous',
    tenantId: req.headers['x-tenant-id'] as string || 'default',
  };
  next();
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error('API Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'NotFoundError') {
    return res.status(404).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
}
`;
}

private generateHooksFile(): string {
  return `// ✅ GENERATED ONCE - You own this file
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function loadHooks(entity: string) {
  const hooksDir = join(__dirname, '../custom/hooks');
  const hookFile = join(hooksDir, \`\${entity}.js\`);

  try {
    return import(hookFile);
  } catch {
    return {};
  }
}
`;
}

generateRuntimeFiles(): GeneratedFile[] {
  return [
    { filename: 'start.ts', content: this.generateStartFile() },
    { filename: 'server.ts', content: this.generateServerFile() },
    { filename: 'migrate.ts', content: this.generateMigrateFile() },
    { filename: 'database.ts', content: this.generateDatabaseFile() },
    { filename: 'middleware.ts', content: this.generateMiddlewareFile() },
    { filename: 'hooks.ts', content: this.generateHooksFile() },
  ];
}
```

**Step 4: Run test to verify it passes**

```bash
npm test tests/generators/bootstrap-generator.test.ts
```
Expected: PASS

**Step 5: Commit**

```bash
git add src/generators/bootstrap/BootstrapGenerator.ts tests/generators/bootstrap-generator.test.ts
git commit -m "feat: implement database, middleware, and hooks file generation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Create init-app CLI Command

**Files:**
- Create: `scripts/init-app.ts`
- Modify: `package.json` (add init-app script)

**Step 1: Create init-app.ts skeleton**

Create `scripts/init-app.ts`:
```typescript
import { mkdir, copyFile, readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, readdirSync } from 'fs';
import { execSync } from 'child_process';
import { BootstrapGenerator } from '../src/generators/bootstrap/BootstrapGenerator.js';
import type { EntityManifest } from '../src/types/manifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function initApp() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('❌ Error: App name required');
    console.error('Usage: npm run init-app <app-name>');
    process.exit(1);
  }

  const appDir = join(process.cwd(), 'apps', appName);

  // Phase 1: Pre-flight checks
  if (existsSync(appDir)) {
    console.error(\`❌ Error: App already exists at \${appDir}\`);
    console.error('Delete the directory first or use generate:* commands to update.');
    process.exit(1);
  }

  console.log(\`\\n🚀 Initializing app: \${appName}\\n\`);

  // Phase 2: Copy static templates
  console.log('📁 Copying templates...');
  await copyTemplates(appName, appDir);

  // Phase 3: Generate smart bootstrap
  console.log('🔧 Generating runtime files...');
  await generateRuntime(appName, appDir);

  // Phase 4: Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('npm install', { cwd: appDir, stdio: 'inherit' });

  console.log(\`\\n✅ App initialized: apps/\${appName}\\n\`);
  console.log('Next steps:');
  console.log(\`  1. cd apps/\${appName}\`);
  console.log(\`  2. npm run generate:routes \${appName}\`);
  console.log(\`  3. npm run generate:ui \${appName}\`);
  console.log('  4. npm run migrate');
  console.log('  5. npm run dev\\n');
}

async function copyTemplates(appName: string, appDir: string) {
  const templatesDir = join(__dirname, '../templates/app-bootstrap');

  // Create app directory structure
  await mkdir(appDir, { recursive: true });
  await mkdir(join(appDir, 'runtime'), { recursive: true });
  await mkdir(join(appDir, 'custom/hooks'), { recursive: true });
  await mkdir(join(appDir, 'generated/api'), { recursive: true });
  await mkdir(join(appDir, 'generated/web'), { recursive: true });

  // Copy static files
  const staticFiles = [
    'index.html',
    '.env.example',
    'tsconfig.api.json',
    'tsconfig.ui.json',
  ];

  for (const file of staticFiles) {
    await copyFile(
      join(templatesDir, file),
      join(appDir, file)
    );
  }

  // Copy and replace placeholders in templates
  const templateFiles = [
    'package.json.template',
    'vite.config.ts.template',
  ];

  for (const file of templateFiles) {
    const content = await readFile(join(templatesDir, file), 'utf-8');
    const replaced = content.replace(/\{\{APP_NAME\}\}/g, appName);
    const outputFile = file.replace('.template', '');
    await writeFile(join(appDir, outputFile), replaced);
  }
}

async function generateRuntime(appName: string, appDir: string) {
  // Load manifests for this app
  const manifestsDir = join(process.cwd(), 'manifests', appName);
  const manifests: EntityManifest[] = [];

  if (existsSync(manifestsDir)) {
    const files = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const content = await readFile(join(manifestsDir, file), 'utf-8');
      manifests.push(JSON.parse(content));
    }
  }

  // Generate runtime files
  const generator = new BootstrapGenerator(manifests);
  const files = generator.generateRuntimeFiles();

  for (const file of files) {
    await writeFile(
      join(appDir, 'runtime', file.filename),
      file.content
    );
  }
}

initApp().catch(err => {
  console.error('Failed to initialize app:', err);
  process.exit(1);
});
```

**Step 2: Add script to package.json**

Edit root `package.json`, add to scripts:
```json
{
  "scripts": {
    "init-app": "tsx scripts/init-app.ts"
  }
}
```

**Step 3: Test init-app command (manual)**

```bash
# This will fail because templates don't exist yet, but checks CLI works
npm run init-app test-app
```
Expected: Error message with usage instructions

**Step 4: Commit**

```bash
git add scripts/init-app.ts package.json
git commit -m "feat: add init-app CLI command

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Fix UIGenerator - Remove Bootstrap File Generation

**Files:**
- Modify: `src/generators/ui-generator.ts`
- Modify: `tests/generators/ui-generator.test.ts`

**Step 1: Remove bootstrap file generation from UIGenerator**

Edit `src/generators/ui-generator.ts`, find `generateFiles()` method and remove:
- Package.json generation
- Vite config generation
- Tsconfig generation

Keep only:
- Component files
- Composable files
- Layout files
- Router files
- Type files

**Step 2: Remove failing tests**

Edit `tests/generators/ui-generator.test.ts`, remove these tests:
```typescript
it('should generate package.json with Vue dependencies', ...)
it('should generate package.json with correct scripts', ...)
it('should generate tsconfig.json with strict mode', ...)
```

**Step 3: Run tests to verify they pass**

```bash
npm test tests/generators/ui-generator.test.ts
```
Expected: All tests pass (26 tests instead of 29)

**Step 4: Commit**

```bash
git add src/generators/ui-generator.ts tests/generators/ui-generator.test.ts
git commit -m "refactor: remove bootstrap file generation from UIGenerator

UIGenerator now only generates files in generated/web/ directory.
Bootstrap files (package.json, vite.config.ts, tsconfig.json) are
handled by init-app command and BootstrapGenerator.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Fix Integration Test for migrate.ts Location

**Files:**
- Modify: `tests/integration/app-generation.test.ts`

**Step 1: Update test expectations for migrate.ts**

Edit `tests/integration/app-generation.test.ts`, find the test:
```typescript
it('should generate migrate.ts with raw SQL imports', () => {
  // OLD expectation:
  // const migratePath = join(outputDir, 'generated/api/migrations/migrate.ts');

  // NEW expectation:
  const migratePath = join(outputDir, 'runtime/migrate.ts');
  const migrateContent = readFileSync(migratePath, 'utf-8');
  expect(migrateContent).toContain('runMigrations');
  expect(migrateContent).toContain('readdirSync');
  expect(migrateContent).toContain('generated/api/migrations');
});
```

**Step 2: Run test to verify it passes**

```bash
npm test tests/integration/app-generation.test.ts
```
Expected: Test passes

**Step 3: Commit**

```bash
git add tests/integration/app-generation.test.ts
git commit -m "test: update migrate.ts location expectation

migrate.ts is now generated by BootstrapGenerator in runtime/ folder,
not by MigrationGenerator in generated/api/migrations/.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Migrate emergency-mgmt App

**Files:**
- Delete: `apps/emergency-mgmt/` (entire directory)
- Create: Fresh `apps/emergency-mgmt/` via init-app
- Restore: `apps/emergency-mgmt/custom/` (from backup)

**Step 1: Backup custom code**

```bash
cp -r apps/emergency-mgmt/custom /tmp/emergency-mgmt-custom-backup
```

**Step 2: Delete existing app**

```bash
rm -rf apps/emergency-mgmt
```

**Step 3: Re-initialize with new structure**

```bash
npm run init-app emergency-mgmt
```
Expected: Success message with next steps

**Step 4: Generate all entity code**

```bash
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt
npm run generate:repositories emergency-mgmt
npm run generate:openapi emergency-mgmt
npm run generate:ui emergency-mgmt
```

**Step 5: Restore custom hooks**

```bash
cp -r /tmp/emergency-mgmt-custom-backup/* apps/emergency-mgmt/custom/
```

**Step 6: Verify app structure**

```bash
ls -la apps/emergency-mgmt/
# Should see: package.json, vite.config.ts, runtime/, generated/, custom/

ls -la apps/emergency-mgmt/runtime/
# Should see: start.ts, server.ts, migrate.ts, database.ts, middleware.ts, hooks.ts

ls -la apps/emergency-mgmt/generated/
# Should see: api/, web/
```

**Step 7: Run migrations**

```bash
cd apps/emergency-mgmt
npm run migrate
```
Expected: All migrations apply successfully

**Step 8: Test development server**

```bash
npm run dev
```
Expected: Server starts, accessible at http://localhost:3000

**Step 9: Commit migrated app**

```bash
git add apps/emergency-mgmt/
git commit -m "refactor: migrate emergency-mgmt to new bootstrap structure

- Deleted old app structure
- Re-initialized with init-app command
- Regenerated all entity code
- Restored custom hooks
- Verified working state

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Run Full Test Suite Verification

**Files:**
- None (verification only)

**Step 1: Run complete test suite**

```bash
npm test
```
Expected: All tests pass (468 total, 0 failures)

**Step 2: If tests fail, investigate and fix**

For each failure:
1. Read error message
2. Identify root cause
3. Fix the issue
4. Re-run tests
5. Commit fix

**Step 3: Document final test results**

Create verification report:
```bash
echo "Test Results - $(date)" > test-results.txt
npm test >> test-results.txt 2>&1
```

**Step 4: Commit verification**

```bash
git add test-results.txt
git commit -m "test: verify all tests pass after bootstrap separation

Final test count: [X] passing, 0 failures

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Update Documentation

**Files:**
- Modify: `CLAUDE.md`
- Modify: `README.md`
- Modify: `apps/emergency-mgmt/README.md`

**Step 1: Update CLAUDE.md with init-app workflow**

Edit `CLAUDE.md`, add section after "Code Generation (Sidecar Pattern)":

```markdown
### Application Initialization Workflow

**Two-phase architecture:**

1. **Init Phase (once)** - `npm run init-app <app-name>`
   - Copies bootstrap templates (package.json, vite.config.ts, etc.)
   - Generates smart runtime files (start.ts, server.ts, migrate.ts, etc.)
   - Installs dependencies
   - Creates directory structure

2. **Generation Phase (repeatable)** - `npm run generate:* <app-name>`
   - Only writes to `apps/{app}/generated/` folder
   - Never touches bootstrap files or runtime/ folder
   - Safe to run multiple times

**For new apps:**
```bash
npm run init-app my-app
npm run generate:routes my-app
npm run generate:ui my-app
cd apps/my-app
npm run migrate
npm run dev
```

**For existing apps:**
Only use `generate:*` commands. Never re-run `init-app`.
```

**Step 2: Update root README.md**

Edit `README.md`, update "Quick Start" section:

```markdown
## Quick Start

1. Initialize a new app:
   ```bash
   npm run init-app my-app
   ```

2. Generate entity code:
   ```bash
   npm run generate:routes my-app
   npm run generate:schemas my-app
   npm run generate:migrations my-app
   npm run generate:repositories my-app
   npm run generate:ui my-app
   ```

3. Run the app:
   ```bash
   cd apps/my-app
   npm run migrate
   npm run dev
   ```

4. Open http://localhost:3000
```

**Step 3: Update emergency-mgmt README**

Edit `apps/emergency-mgmt/README.md`, add note at top:

```markdown
# Emergency Management System

> **Note:** This app was initialized with `npm run init-app emergency-mgmt`.
> To regenerate entity code, use `npm run generate:* emergency-mgmt` from the root directory.
> Never manually edit files in `generated/` folder - they will be overwritten.
```

**Step 4: Commit documentation**

```bash
git add CLAUDE.md README.md apps/emergency-mgmt/README.md
git commit -m "docs: update for init-app and bootstrap separation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Success Criteria

- [ ] All 468 tests pass (currently 455 passing, 13 failing)
- [ ] `npm run init-app emergency-mgmt` creates working app
- [ ] `npm run generate:ui emergency-mgmt` only writes to `generated/web/`
- [ ] Running generators multiple times is safe (no bootstrap changes)
- [ ] Development server starts and serves both API and UI
- [ ] Clear separation: `runtime/` (human), `generated/` (regenerated)

---

## Rollback Plan

If implementation fails:
```bash
git reset --hard origin/feature/governance-ui-layer
```

All work is in feature branch, easy to discard if needed.
