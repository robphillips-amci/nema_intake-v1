// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import express from 'express';
import { applicationRouter } from '../generated/api/routes/applications.js';
import { childcareenrollmentRouter } from '../generated/api/routes/childcareenrollments.js';
import { documentRouter } from '../generated/api/routes/documents.js';
import { eligibilitydeterminationRouter } from '../generated/api/routes/eligibilitydeterminations.js';
import { eligibilityruleRouter } from '../generated/api/routes/eligibilityrules.js';
import { enrollmentRouter } from '../generated/api/routes/enrollments.js';
import { familycaseRouter } from '../generated/api/routes/familycases.js';
import { householdRouter } from '../generated/api/routes/households.js';
import { personRouter } from '../generated/api/routes/people.js';
import { programRouter } from '../generated/api/routes/programs.js';
import { referralRouter } from '../generated/api/routes/referrals.js';
import { serviceRouter } from '../generated/api/routes/services.js';
import { taskRouter } from '../generated/api/routes/tasks.js';
import { volunteerRouter } from '../generated/api/routes/volunteers.js';
import { weatherizationprojectRouter } from '../generated/api/routes/weatherizationprojects.js';
import { eligibilityRouter } from '../custom/routes/eligibility.js';
import { demoRouter } from '../custom/routes/demo.js';
import { requestContextMiddleware } from './middleware.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestContextMiddleware);

  app.use('/api', applicationRouter);
  app.use('/api', childcareenrollmentRouter);
  app.use('/api', documentRouter);
  app.use('/api', eligibilitydeterminationRouter);
  app.use('/api', eligibilityruleRouter);
  app.use('/api', enrollmentRouter);
  app.use('/api', familycaseRouter);
  app.use('/api', householdRouter);
  app.use('/api', personRouter);
  app.use('/api', programRouter);
  app.use('/api', referralRouter);
  app.use('/api', serviceRouter);
  app.use('/api', taskRouter);
  app.use('/api', volunteerRouter);
  app.use('/api', weatherizationprojectRouter);

  // Custom routes
  app.use('/api', eligibilityRouter);
  app.use('/api', demoRouter);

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
