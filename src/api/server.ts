import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { manifestRoutes } from './routes/manifests.js';
import { recordRoutes } from './routes/records.js';
import { traceRoutes } from './routes/traces.js';
import { initializeCapabilities } from '../core/capabilities/index.js';
import { initializeDatabase, healthCheck as dbHealthCheck, closeDatabase } from '../infrastructure/storage/db.js';
import type { AppContainer } from '../container.js';
import { createInMemoryContainer, registerManifest } from '../container-memory.js';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
}

// Flag to track if we're using database storage
let useDatabase = false;

// Create and configure Express app (without 404/error handlers)
export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Request logging in development
  if (process.env.NODE_ENV === 'development') {
    app.use((req: Request, _res: Response, next: NextFunction) => {
      console.log(`${req.method} ${req.path}`);
      next();
    });
  }

  // Health check
  app.get('/health', async (_req: Request, res: Response) => {
    const dbStatus = useDatabase ? await dbHealthCheck() : null;
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      storage: useDatabase ? 'database' : 'memory',
      database: useDatabase ? (dbStatus ? 'connected' : 'disconnected') : 'not configured',
    });
  });

  // API routes
  app.use('/api/manifests', manifestRoutes);
  app.use('/api/records', recordRoutes);
  app.use('/api/traces', traceRoutes);

  return app;
}

// Add 404 and error handlers (call after all routes are registered)
export function finalizeApp(app: Express): void {
  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Error handler
  app.use((err: ApiError, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API Error:', err);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';
    const code = err.code || 'INTERNAL_ERROR';

    res.status(statusCode).json({
      error: {
        code,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
      },
    });
  });
}

// Start the server
export async function startServer(port?: number): Promise<void> {
  const serverPort = port || parseInt(process.env.PORT || '4000');

  // Initialize capabilities before starting
  initializeCapabilities();

  // Initialize database if DATABASE_URL or DB_HOST is configured
  if (process.env.DATABASE_URL || process.env.DB_HOST) {
    try {
      initializeDatabase();
      const dbOk = await dbHealthCheck();
      if (dbOk) {
        useDatabase = true;
        console.log('Database connection established');
      } else {
        console.warn('Database configured but not reachable, using in-memory storage');
      }
    } catch (error) {
      console.warn('Failed to connect to database, using in-memory storage:', error);
    }
  } else {
    console.log('No database configured, using in-memory storage');
  }

  const app = createApp();

  // Create in-memory container for agent routes (works with or without database)
  const container = createInMemoryContainer();

  // Note: Manifests are loaded from filesystem (manifests/ directory) by API routes
  // No need to seed in-memory store - filesystem is source of truth

  // Register a sample manifest for agent testing
  const resourceRequestManifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    version: '1.0.0',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'], default: 'routine', required: false },
      { name: 'estimated_cost', type: 'integer', required: false },
      { name: 'assigned_to', type: 'user_reference', required: false },
      { name: 'requesting_jurisdiction', type: 'reference', target: 'Jurisdiction', required: false },
      { name: 'approval_state', type: 'enum', values: ['none', 'pending', 'approved', 'rejected'], default: 'none', required: false },
    ],
    capabilities: [
      { capability: 'audit', binding: 'always' },
      { capability: 'assignment', binding: 'always', config: { assignment_rules: ['jurisdiction_based'] } },
      {
        capability: 'escalation',
        binding: 'conditional',
        when: { field: 'urgency', operator: '==', value: 'immediate' },
        config: { threshold_minutes: 15, escalate_to: 'role:regional_coordinator' },
      },
      {
        capability: 'approval',
        binding: 'conditional',
        when: { field: 'estimated_cost', operator: '>', value: 50000 },
        config: {
          blocked_states: ['assigned', 'in_progress'],
          approver_roles: ['manager', 'director'],
        },
      },
    ],
    lifecycle: {
      states: ['draft', 'submitted', 'assigned', 'in_progress', 'fulfilled', 'closed'],
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'submitted', requires: ['title', 'requesting_jurisdiction'] },
        { from: 'submitted', to: 'assigned', on: 'assignment_made' },
        { from: 'assigned', to: 'in_progress' },
        { from: 'in_progress', to: 'fulfilled' },
        { from: 'fulfilled', to: 'closed' },
      ],
    },
  };
  registerManifest(resourceRequestManifest);

  // Register Jurisdiction entity for agent references
  const jurisdictionManifest = {
    entity: 'Jurisdiction',
    namespace: 'emergency_management',
    version: '1.0.0',
    fields: [
      { name: 'name', type: 'string', required: true },
      { name: 'code', type: 'string', required: true },
      { name: 'type', type: 'enum', values: ['county', 'city', 'state', 'federal'], default: 'county', required: false },
      { name: 'parent_jurisdiction', type: 'reference', target: 'Jurisdiction', required: false },
    ],
    capabilities: [
      { capability: 'audit', binding: 'always' },
    ],
    lifecycle: {
      states: ['active', 'inactive'],
      initial: 'active',
      transitions: [
        { from: 'active', to: 'inactive' },
        { from: 'inactive', to: 'active' },
      ],
    },
  };
  registerManifest(jurisdictionManifest);

  // Register agent routes
  await registerAgentRoutes(app, container);
  console.log('Agent routes registered at /api/agent');

  // Register pipeline routes
  await registerPipelineRoutes(app, container);
  console.log('Pipeline routes registered at /api/pipeline');

  // Register pattern routes
  await registerPatternRoutes(app, container);
  console.log('Pattern routes registered at /api/patterns');

  // Add 404 and error handlers (must be last)
  finalizeApp(app);

  app.listen(serverPort, () => {
    console.log(`Cohesive API server running on port ${serverPort}`);
    console.log(`Storage mode: ${useDatabase ? 'PostgreSQL' : 'in-memory'}`);
    console.log(`Health check: http://localhost:${serverPort}/health`);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully');
    if (useDatabase) {
      await closeDatabase();
    }
    process.exit(0);
  });
}

// Check if database mode is enabled
export function isDatabaseEnabled(): boolean {
  return useDatabase;
}

// Enable database mode (for testing)
export function setDatabaseEnabled(enabled: boolean): void {
  useDatabase = enabled;
}

// Helper to create API errors
export function createApiError(message: string, statusCode: number, code?: string): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

/**
 * Register agent routes with a container.
 * Call this after createApp() if you have a container.
 */
export async function registerAgentRoutes(app: Express, container: AppContainer): Promise<void> {
  const { createAgentRoutes } = await import('./routes/agent.js');
  const agentRouter = createAgentRoutes(container);

  // Mount agent routes
  app.use('/api/agent', agentRouter);
}

/**
 * Register pipeline routes with a container.
 * Call this after createApp() if you have a container.
 */
export async function registerPipelineRoutes(app: Express, container: AppContainer): Promise<void> {
  const { createPipelineRoutes } = await import('./routes/pipeline.js');
  const { authMiddleware } = await import('./middleware/auth.js');
  const pipelineRouter = createPipelineRoutes(container);

  // Mount pipeline routes with auth middleware (skip auth for development)
  app.use('/api/pipeline', authMiddleware({ skipAuth: true }), pipelineRouter);
}

/**
 * Register pattern routes with a container.
 * Call this after createApp() if you have a container.
 */
export async function registerPatternRoutes(app: Express, container: AppContainer): Promise<void> {
  const { createPatternRoutes } = await import('./routes/patterns.js');
  const patternRouter = createPatternRoutes(container);

  // Mount pattern routes
  app.use('/api/patterns', patternRouter);
}
