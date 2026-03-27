import { Router } from 'express';
import { EligibilityRuleSchema, CreateEligibilityRuleSchema, UpdateEligibilityRuleSchema } from '../schemas/EligibilityRule.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const eligibilityruleRouter = Router();

// CREATE
eligibilityruleRouter.post('/eligibilityrules', async (req, res, next) => {
  try {
    const validated = CreateEligibilityRuleSchema.parse(req.body);
    const modified = await hooks.eligibilityrules.beforeCreate?.(validated) ?? validated;
    const eligibilityrule = await repositories.eligibilityrule.create(modified);
    await hooks.eligibilityrules.afterCreate?.(eligibilityrule);
    res.status(201).json(eligibilityrule);
  } catch (error) {
    next(error);
  }
});

// READ ALL
eligibilityruleRouter.get('/eligibilityrules', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.eligibilityrule.findAll({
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
eligibilityruleRouter.get('/eligibilityrules/:id', async (req, res, next) => {
  try {
    const eligibilityrule = await repositories.eligibilityrule.findById(req.params.id);
    if (!eligibilityrule) {
      return res.status(404).json({ error: 'EligibilityRule not found' });
    }
    res.json(eligibilityrule);
  } catch (error) {
    next(error);
  }
});

// UPDATE
eligibilityruleRouter.patch('/eligibilityrules/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateEligibilityRuleSchema.parse(data);
    const modified = await hooks.eligibilityrules.beforeUpdate?.(req.params.id, validated) ?? validated;
    const eligibilityrule = await repositories.eligibilityrule.update(req.params.id, version, modified);
    await hooks.eligibilityrules.afterUpdate?.(eligibilityrule);
    res.json(eligibilityrule);
  } catch (error) {
    next(error);
  }
});

// DELETE
eligibilityruleRouter.delete('/eligibilityrules/:id', async (req, res, next) => {
  try {
    await hooks.eligibilityrules.beforeDelete?.(req.params.id);
    await repositories.eligibilityrule.delete(req.params.id);
    await hooks.eligibilityrules.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
