// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import express from 'express';
import { assistanceRouter } from '../generated/api/routes/assistances.js';
import { disastereventRouter } from '../generated/api/routes/disasterevents.js';
import { disasterprogramRouter } from '../generated/api/routes/disasterprograms.js';
import { eligibilitydeterminationRouter } from '../generated/api/routes/eligibilitydeterminations.js';
import { eligibilityruleRouter } from '../generated/api/routes/eligibilityrules.js';
import { intakeapplicationRouter } from '../generated/api/routes/intakeapplications.js';
import { programRouter } from '../generated/api/routes/programs.js';
import { survivorhouseholdRouter } from '../generated/api/routes/survivorhouseholds.js';
import { survivorRouter } from '../generated/api/routes/survivors.js';
import { requestContextMiddleware } from './middleware.js';

// Custom routes
import { eligibilityRouter } from '../custom/routes/eligibility.js';
import { intakeRouter } from '../custom/routes/intake.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestContextMiddleware);

  app.use('/api', assistanceRouter);
  app.use('/api', disastereventRouter);
  app.use('/api', disasterprogramRouter);
  app.use('/api', eligibilitydeterminationRouter);
  app.use('/api', eligibilityruleRouter);
  app.use('/api', intakeapplicationRouter);
  app.use('/api', programRouter);
  app.use('/api', survivorhouseholdRouter);
  app.use('/api', survivorRouter);

  // Custom routes
  app.use('/api', eligibilityRouter);
  app.use('/api', intakeRouter);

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
