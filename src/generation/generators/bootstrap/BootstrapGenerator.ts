import type { EntityManifest } from '../../../core/schema/manifest.js';
import { createHash } from 'crypto';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class BootstrapGenerator {
  constructor(
    private appName: string,
    private manifests: EntityManifest[]
  ) {}

  private generateStartFile(): string {
    return `// ✅ GENERATED ONCE - You own this file
// Unified server startup - serves both API and Frontend

import { createApp } from './server.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function startUnifiedServer() {
  const isDev = process.env.NODE_ENV !== 'production';
  const port = parseInt(process.env.PORT || '3000');

  // Run migrations if enabled (only load migrate.ts when actually needed)
  if (process.env.RUN_MIGRATIONS !== 'false' && !isDev) {
    const { runMigrations } = await import('./migrate.js');
    await runMigrations();
  }

  const app = await createApp();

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

export async function createApp() {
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

  private generateDatabaseFile(): string {
    const schemaName = this.appName.replace(/-/g, '_');
    return `// ✅ GENERATED ONCE - You own this file
import { createPool as createDbPool } from '@cohesive/db';

export function createPool() {
  // Prefer TEST_* vars for test environment
  const host = process.env.TEST_DATABASE_HOST || process.env.DB_HOST || 'localhost';
  const port = process.env.TEST_DATABASE_PORT || process.env.DB_PORT || '5432';
  const database = process.env.TEST_DATABASE_NAME || process.env.DB_NAME || 'cohesive';
  const user = process.env.TEST_DATABASE_USER || process.env.DB_USER || 'postgres';
  const password = process.env.TEST_DATABASE_PASSWORD || process.env.DB_PASSWORD || 'postgres';

  const connectionString = \`postgresql://\${user}:\${password}@\${host}:\${port}/\${database}\`;

  return createDbPool({
    connectionString,
    schema: '${schemaName}',
    max: 20
  });
}

// Export singleton pool instance for use across the app
export const pool = createPool();
`;
  }

  private generateMiddlewareFile(): string {
    return `// ✅ GENERATED ONCE - You own this file
import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request type to include context
declare global {
  namespace Express {
    interface Request {
      context: {
        requestId: string;
        userId: string;
        tenantId: string;
      };
    }
  }
}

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

  private generateRepositoriesFile(): string {
    const entityImports = this.manifests
      .map(m => {
        const entityLower = m.entity.toLowerCase();
        return `import { ${m.entity}Repository } from '../generated/api/repositories/${m.entity}Repository.js';`;
      })
      .join('\n');

    const entityRegistrations = this.manifests
      .map(m => {
        const entityLower = m.entity.toLowerCase();
        return `  ${entityLower}: new ${m.entity}Repository(pool),`;
      })
      .join('\n');

    return `// ✅ GENERATED ONCE - You own this file
import { createPool } from './database.js';
${entityImports}

const pool = createPool();

export const repositories = {
${entityRegistrations}
};
`;
  }

  private generateHooksFile(): string {
    const entityNames = this.manifests.map(m => m.entity.toLowerCase());
    const hookImports = entityNames
      .map(e => `  ${e}: {} as any,`)
      .join('\n');

    return `// ✅ GENERATED ONCE - You own this file
// Dynamic hook loading for custom business logic
export const hooks = {
${hookImports}
};

// Load hooks dynamically at runtime
export async function loadHooks() {
  const entities = [${entityNames.map(e => `'${e}'`).join(', ')}];

  for (const entity of entities) {
    try {
      const hookModule = await import(\`../custom/hooks/\${entity}.js\`);
      hooks[entity] = hookModule.default || hookModule;
    } catch {
      // Hook file doesn't exist or failed to load, use empty hooks
    }
  }
}
`;
  }

  /**
   * Calculate unique test database port for app
   * Base port 5432 + (hash(appName) % 100)
   * Must match IntegrationValidator.getTestDbPort() algorithm
   */
  private getTestDbPort(): number {
    const hash = createHash('md5').update(this.appName).digest('hex');
    const offset = parseInt(hash.substring(0, 8), 16) % 100;
    return 5432 + offset;
  }

  private generateDockerComposeTest(): string {
    const port = this.getTestDbPort();

    return `version: '3.8'

services:
  ${this.appName}-test-db:
    image: postgres:16-alpine
    container_name: ${this.appName}-test-db
    environment:
      POSTGRES_USER: test_user
      POSTGRES_PASSWORD: test_password
      POSTGRES_DB: test_db
    ports:
      - "${port}:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test_user -d test_db"]
      interval: 5s
      timeout: 5s
      retries: 5
    volumes:
      - ${this.appName}-test-db-data:/var/lib/postgresql/data

volumes:
  ${this.appName}-test-db-data:
`;
  }

  private generateVitestConfig(): string {
    return `import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';
import vue from '@vitejs/plugin-vue';

config({ path: './generated/tests-shared/.env' });

export default defineConfig({
  plugins: [vue()],
  resolve: {
    extensions: ['.ts', '.js', '.vue', '.json']
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    globalSetup: './generated/tests-shared/global-setup.ts',

    include: [
      'generated/api/tests/**/*.test.ts',
      'generated/web/tests/**/*.test.ts',
      'custom/tests/**/*.test.ts'
    ],

    exclude: [
      'node_modules/**',
      'dist/**'
    ],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'generated/api/**/*.ts',
        'generated/web/**/*.ts',
        'custom/**/*.ts'
      ],
      exclude: [
        '**/*.test.ts',
        '**/*.integration.test.ts',
        'generated/tests-shared/**',
        'generated/api/migrations/**'
      ]
    },

    pool: 'forks',
    isolate: false,
    maxForks: 1,
    minForks: 1,
    sequence: {
      hooks: 'stack'
    }
  }
});`;
  }

  private generatePackageJson(): string {
    const pkg = {
      name: this.appName,
      version: '1.0.0',
      type: 'module',
      description: 'Generated Application',
      scripts: {
        dev: "tsx watch --ignore 'generated/**/*.timestamp-*' --ignore 'vite.config.ts.timestamp-*' runtime/start.ts",
        build: 'npm run build:api && npm run build:ui',
        'build:api': 'tsc -p tsconfig.api.json',
        'build:ui': 'vite build',
        start: 'NODE_ENV=production node dist/runtime/start.js',
        migrate: 'tsx runtime/migrate.ts',
        'type-check': 'tsc --noEmit -p tsconfig.api.json',
        test: 'vitest',
        'test:unit': 'vitest run --exclude "**/*.integration.test.ts"',
        'test:integration': "vitest run '**/*.integration.test.ts'",
        'test:coverage': 'vitest run --coverage',
        // Note: Domain-specific filtering (test:api, test:ui) doesn't work reliably with vitest
        // Use 'npm test' to run all unit tests (api + ui + custom)
        'test:e2e:api': 'vitest run tests/e2e/api',
        'test:e2e:browser': 'playwright test',
        'test:e2e': 'npm run test:e2e:api && npm run test:e2e:browser',
        up: 'docker compose -f docker-compose.yml up -d',
        down: 'docker compose -f docker-compose.yml down -v',
        log: 'docker compose -f docker-compose.yml logs -f',
      },
      dependencies: {
        '@primeuix/themes': '^2.0.3',
        axios: '^1.6.0',
        cors: '^2.8.5',
        dotenv: '^17.2.3',
        express: '^5.2.1',
        pg: '^8.17.2',
        primeicons: '^7.0.0',
        primevue: '^4.5.4',
        uuid: '^13.0.0',
        vue: '^3.4.0',
        'vue-router': '^4.3.0',
        zod: '^4.3.5',
      },
      devDependencies: {
        '@playwright/test': '^1.41.0',
        '@types/cors': '^2.8.19',
        '@types/express': '^5.0.6',
        '@types/node': '^25.0.10',
        '@types/pg': '^8.16.0',
        '@types/supertest': '^6.0.3',
        '@vitejs/plugin-vue': '^5.0.0',
        '@vitest/ui': '^4.0.18',
        '@vue/test-utils': '^2.4.3',
        'happy-dom': '^20.5.0',
        supertest: '^7.2.2',
        tsx: '^4.21.0',
        typescript: '^5.9.3',
        vite: '^5.4.21',
        vitest: '^4.0.17',
        'vue-tsc': '^1.8.27',
      },
    };

    return JSON.stringify(pkg, null, 2);
  }

  generateRuntimeFiles(): GeneratedFile[] {
    return [
      { filename: 'start.ts', content: this.generateStartFile() },
      { filename: 'server.ts', content: this.generateServerFile() },
      { filename: 'migrate.ts', content: this.generateMigrateFile() },
      { filename: 'database.ts', content: this.generateDatabaseFile() },
      { filename: 'middleware.ts', content: this.generateMiddlewareFile() },
      { filename: 'repositories.ts', content: this.generateRepositoriesFile() },
      { filename: 'hooks.ts', content: this.generateHooksFile() },
      { filename: 'docker-compose.test.yml', content: this.generateDockerComposeTest() },
      { filename: 'vitest.config.ts', content: this.generateVitestConfig() },
      { filename: 'package.json', content: this.generatePackageJson() },
    ];
  }
}
