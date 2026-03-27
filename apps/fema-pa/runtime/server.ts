// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import express from 'express';
import { costlineitemRouter } from '../generated/api/routes/costlineitems.js';
import { damageassessmentRouter } from '../generated/api/routes/damageassessments.js';
import { documentationRouter } from '../generated/api/routes/documentations.js';
import { equipmentRouter } from '../generated/api/routes/equipment.js';
import { facilityRouter } from '../generated/api/routes/facilities.js';
import { mutualaidagreementRouter } from '../generated/api/routes/mutualaidagreements.js';
import { personnelRouter } from '../generated/api/routes/personnel.js';
import { policyRouter } from '../generated/api/routes/policies.js';
import { projectworksheetRouter } from '../generated/api/routes/projectworksheets.js';
import { specialconsiderationRouter } from '../generated/api/routes/specialconsiderations.js';
import { requestContextMiddleware } from './middleware.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestContextMiddleware);

  app.use('/api', costlineitemRouter);
  app.use('/api', damageassessmentRouter);
  app.use('/api', documentationRouter);
  app.use('/api', equipmentRouter);
  app.use('/api', facilityRouter);
  app.use('/api', mutualaidagreementRouter);
  app.use('/api', personnelRouter);
  app.use('/api', policyRouter);
  app.use('/api', projectworksheetRouter);
  app.use('/api', specialconsiderationRouter);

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
