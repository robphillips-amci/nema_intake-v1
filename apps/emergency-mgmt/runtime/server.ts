// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import express from 'express';
import { documentRouter } from '../generated/api/routes/documents.js';
import { documentversionRouter } from '../generated/api/routes/documentversions.js';
import { incidentRouter } from '../generated/api/routes/incidents.js';
import { incidentupdateRouter } from '../generated/api/routes/incidentupdates.js';
import { locationRouter } from '../generated/api/routes/locations.js';
import { resourceRouter } from '../generated/api/routes/resources.js';
import { responderRouter } from '../generated/api/routes/responders.js';
import { teamRouter } from '../generated/api/routes/teams.js';
import { requestContextMiddleware } from './middleware.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestContextMiddleware);

  app.use('/api', documentRouter);
  app.use('/api', documentversionRouter);
  app.use('/api', incidentRouter);
  app.use('/api', incidentupdateRouter);
  app.use('/api', locationRouter);
  app.use('/api', resourceRouter);
  app.use('/api', responderRouter);
  app.use('/api', teamRouter);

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
        error: `Validation failed: ${fields}`,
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
    console.log(`✓ Server listening on port ${port}`);
  });
}
