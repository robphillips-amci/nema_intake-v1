import { Router } from 'express';
import { EligibilityDeterminationSchema, CreateEligibilityDeterminationSchema, UpdateEligibilityDeterminationSchema } from '../schemas/EligibilityDetermination.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const eligibilitydeterminationRouter = Router();

// CREATE
eligibilitydeterminationRouter.post('/eligibilitydeterminations', async (req, res, next) => {
  try {
    const validated = CreateEligibilityDeterminationSchema.parse(req.body);
    const modified = await hooks.eligibilitydeterminations.beforeCreate?.(validated) ?? validated;
    const eligibilitydetermination = await repositories.eligibilitydetermination.create(modified);
    await hooks.eligibilitydeterminations.afterCreate?.(eligibilitydetermination);
    res.status(201).json(eligibilitydetermination);
  } catch (error) {
    next(error);
  }
});

// READ ALL
eligibilitydeterminationRouter.get('/eligibilitydeterminations', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.eligibilitydetermination.findAll({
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
eligibilitydeterminationRouter.get('/eligibilitydeterminations/:id', async (req, res, next) => {
  try {
    const eligibilitydetermination = await repositories.eligibilitydetermination.findById(req.params.id);
    if (!eligibilitydetermination) {
      return res.status(404).json({ error: 'EligibilityDetermination not found' });
    }
    res.json(eligibilitydetermination);
  } catch (error) {
    next(error);
  }
});

// UPDATE
eligibilitydeterminationRouter.patch('/eligibilitydeterminations/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateEligibilityDeterminationSchema.parse(data);
    const modified = await hooks.eligibilitydeterminations.beforeUpdate?.(req.params.id, validated) ?? validated;
    const eligibilitydetermination = await repositories.eligibilitydetermination.update(req.params.id, version, modified);
    await hooks.eligibilitydeterminations.afterUpdate?.(eligibilitydetermination);
    res.json(eligibilitydetermination);
  } catch (error) {
    next(error);
  }
});

// DELETE
eligibilitydeterminationRouter.delete('/eligibilitydeterminations/:id', async (req, res, next) => {
  try {
    await hooks.eligibilitydeterminations.beforeDelete?.(req.params.id);
    await repositories.eligibilitydetermination.delete(req.params.id);
    await hooks.eligibilitydeterminations.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
