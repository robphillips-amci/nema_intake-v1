/**
 * Demo Data Routes
 *
 * Provides endpoints for generating and clearing demo data
 * for testing and demonstration purposes.
 */

import { Router } from 'express';
import { z } from 'zod';
import { demoDataGenerator } from '../services/DemoDataGenerator.js';

export const demoRouter = Router();

/**
 * GET /api/demo/ping
 * Simple test endpoint
 */
demoRouter.get('/demo/ping', (req, res) => {
  res.json({ message: 'pong', timestamp: new Date().toISOString() });
});

// Schema for generate request
const GenerateDemoRequestSchema = z.object({
  count: z.number().int().min(1).max(20).optional().default(5),
});

/**
 * POST /api/demo/generate
 *
 * Generate demo households with realistic test data.
 * Creates households with varied eligibility profiles.
 */
demoRouter.post('/demo/generate', async (req, res, next) => {
  try {
    const { count } = GenerateDemoRequestSchema.parse(req.body);

    const result = await demoDataGenerator.generateDemoData(count);

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/demo/clear
 *
 * Clear all demo-generated data.
 * Only affects households with DEMO- prefix in household_number.
 */
demoRouter.delete('/demo/clear', async (req, res, next) => {
  try {
    const result = await demoDataGenerator.clearDemoData();

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/demo/status
 *
 * Get information about current demo data in the system.
 */
demoRouter.get('/demo/status', async (req, res, next) => {
  try {
    const { repositories } = await import('../../runtime/repositories.js');
    const allHouseholds = await repositories.household.findAll({ limit: 1000 });
    const demoHouseholds = allHouseholds.data.filter(h =>
      h.household_number.startsWith('DEMO-')
    );

    let totalDemoPeople = 0;
    for (const household of demoHouseholds) {
      const people = await repositories.person.findByHouseholdId(household.id);
      totalDemoPeople += people.length;
    }

    res.json({
      demo_households: demoHouseholds.length,
      demo_people: totalDemoPeople,
      total_households: allHouseholds.data.length,
      demo_percentage: allHouseholds.data.length > 0
        ? Math.round((demoHouseholds.length / allHouseholds.data.length) * 100)
        : 0,
    });
  } catch (error) {
    next(error);
  }
});
