import type { EntityManifest } from '../../core/schema/manifest.js';
import { pluralize } from '../../core/utils/pluralization.js';

export class RuntimeGenerator {
  constructor(
    private manifests: EntityManifest[],
    private appName: string
  ) {}

  generate(): Record<string, string> {
    return {
      'server.ts': this.generateServer(),
      'hooks.ts': this.generateHooks(),
      'repositories.ts': this.generateRepositories(),
      'database.ts': this.generateDatabase(),
      'index.ts': this.generateIndex(),
      'middleware.ts': this.generateMiddleware(),
    };
  }

  private generateServer(): string {
    const imports = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `import { ${entityLower}Router } from '../generated/api/routes/${pluralize(entityLower)}.js';`;
    }).join('\n');

    const registrations = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `  app.use('/api', ${entityLower}Router);`;
    }).join('\n');

    return `// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import express from 'express';
${imports}
import { requestContextMiddleware } from './middleware.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestContextMiddleware);

${registrations}

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Handle Zod validation errors
    if (err.name === 'ZodError') {
      console.error('Validation error:', err.issues);
      // Extract field names for error message
      const fields = err.issues.map((e: any) => e.path.join('.') || 'unknown').join(', ');
      return res.status(400).json({
        error: \`Validation failed: \${fields}\`,
        code: 'VALIDATION_ERROR',
        details: err.issues,
      });
    }

    // Handle PostgreSQL errors (invalid UUID, etc.)
    if (err.code && err.code.startsWith('22')) {
      console.error('Database validation error:', err.message);
      return res.status(400).json({
        error: 'Invalid input format',
        code: 'INVALID_INPUT',
      });
    }

    // Handle not found errors
    if (err.message?.includes('not found') || err.message?.includes('Not found')) {
      console.error('Not found:', err.message);
      return res.status(404).json({
        error: err.message,
        code: 'NOT_FOUND',
      });
    }

    // Handle concurrency errors
    if (err.message?.includes('Concurrency error')) {
      console.error('Concurrency error:', err.message);
      return res.status(409).json({
        error: err.message,
        code: 'CONCURRENCY_ERROR',
      });
    }

    console.error('Server error:', err.message || err);
    res.status(err.statusCode || 500).json({
      error: err.message || 'Internal server error',
      code: err.code,
    });
  });

  return app;
}

// Export singleton app for testing
export const app = createApp();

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
      return `import * as ${entityLower}Hooks from '../custom/hooks/${pluralize(entityLower)}.js';`;
    }).join('\n');

    const hookExports = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      return `  ${pluralize(entityLower)}: ${entityLower}Hooks,`;
    }).join('\n');

    return `// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

${imports}

export const hooks = {
${hookExports}
};
`;
  }

  private generateRepositories(): string {
    const imports = this.manifests.map(m => {
      const entityName = m.entity;
      return `import { ${entityName}Repository } from '../generated/api/repositories/${entityName}Repository.js';`;
    }).join('\n');

    const instances = this.manifests.map(m => {
      const entityLower = m.entity.toLowerCase();
      const entityName = m.entity;
      return `  ${entityLower}: new ${entityName}Repository(pool),`;
    }).join('\n');

    return `// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import { pool } from './database.js';
${imports}

export const repositories = {
${instances}
};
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
