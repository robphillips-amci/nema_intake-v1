import { Router } from 'express';
import { SurvivorHouseholdSchema, CreateSurvivorHouseholdSchema, UpdateSurvivorHouseholdSchema } from '../schemas/SurvivorHousehold.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const survivorhouseholdRouter = Router();

// CREATE
survivorhouseholdRouter.post('/survivorhouseholds', async (req, res, next) => {
  try {
    const validated = CreateSurvivorHouseholdSchema.parse(req.body);
    const modified = await hooks.survivorhouseholds.beforeCreate?.(validated) ?? validated;
    const survivorhousehold = await repositories.survivorhousehold.create(modified);
    await hooks.survivorhouseholds.afterCreate?.(survivorhousehold);
    res.status(201).json(survivorhousehold);
  } catch (error) {
    next(error);
  }
});

// READ ALL
survivorhouseholdRouter.get('/survivorhouseholds', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.survivorhousehold.findAll({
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
survivorhouseholdRouter.get('/survivorhouseholds/:id', async (req, res, next) => {
  try {
    const survivorhousehold = await repositories.survivorhousehold.findById(req.params.id);
    if (!survivorhousehold) {
      return res.status(404).json({ error: 'SurvivorHousehold not found' });
    }
    res.json(survivorhousehold);
  } catch (error) {
    next(error);
  }
});

// UPDATE
survivorhouseholdRouter.patch('/survivorhouseholds/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateSurvivorHouseholdSchema.parse(data);
    const modified = await hooks.survivorhouseholds.beforeUpdate?.(req.params.id, validated) ?? validated;
    const survivorhousehold = await repositories.survivorhousehold.update(req.params.id, version, modified);
    await hooks.survivorhouseholds.afterUpdate?.(survivorhousehold);
    res.json(survivorhousehold);
  } catch (error) {
    next(error);
  }
});

// DELETE
survivorhouseholdRouter.delete('/survivorhouseholds/:id', async (req, res, next) => {
  try {
    await hooks.survivorhouseholds.beforeDelete?.(req.params.id);
    await repositories.survivorhousehold.delete(req.params.id);
    await hooks.survivorhouseholds.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  survivorhouseholdRouter.post('/survivorhouseholds/:id/transitions/submitted', async (req, res) => {
    // TODO: Implement submitted transition for survivorhousehold
    // Required fields: none
    // Validate transition from draft to submitted
    const { id } = req.params;
    res.json({ id, state: 'submitted', ...req.body });
  });

  survivorhouseholdRouter.post('/survivorhouseholds/:id/transitions/in_review', async (req, res) => {
    // TODO: Implement in_review transition for survivorhousehold
    // Required fields: none
    // Validate transition from submitted to in_review
    const { id } = req.params;
    res.json({ id, state: 'in_review', ...req.body });
  });

  survivorhouseholdRouter.post('/survivorhouseholds/:id/transitions/determined', async (req, res) => {
    // TODO: Implement determined transition for survivorhousehold
    // Required fields: none
    // Validate transition from in_review to determined
    const { id } = req.params;
    res.json({ id, state: 'determined', ...req.body });
  });

  survivorhouseholdRouter.post('/survivorhouseholds/:id/transitions/close', async (req, res) => {
    // TODO: Implement close transition for survivorhousehold
    // Required fields: none
    // Validate transition from determined to closed
    const { id } = req.params;
    res.json({ id, state: 'closed', ...req.body });
  });

  survivorhouseholdRouter.post('/survivorhouseholds/:id/transitions/draft', async (req, res) => {
    // TODO: Implement draft transition for survivorhousehold
    // Required fields: none
    // Validate transition from submitted to draft
    const { id } = req.params;
    res.json({ id, state: 'draft', ...req.body });
  });