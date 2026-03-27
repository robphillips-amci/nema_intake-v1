import { Router } from 'express';
import { SurvivorSchema, CreateSurvivorSchema, UpdateSurvivorSchema } from '../schemas/Survivor.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const survivorRouter = Router();

// CREATE
survivorRouter.post('/survivors', async (req, res, next) => {
  try {
    const validated = CreateSurvivorSchema.parse(req.body);
    const modified = await hooks.survivors.beforeCreate?.(validated) ?? validated;
    const survivor = await repositories.survivor.create(modified);
    await hooks.survivors.afterCreate?.(survivor);
    res.status(201).json(survivor);
  } catch (error) {
    next(error);
  }
});

// READ ALL
survivorRouter.get('/survivors', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.survivor.findAll({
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
survivorRouter.get('/survivors/:id', async (req, res, next) => {
  try {
    const survivor = await repositories.survivor.findById(req.params.id);
    if (!survivor) {
      return res.status(404).json({ error: 'Survivor not found' });
    }
    res.json(survivor);
  } catch (error) {
    next(error);
  }
});

// UPDATE
survivorRouter.patch('/survivors/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateSurvivorSchema.parse(data);
    const modified = await hooks.survivors.beforeUpdate?.(req.params.id, validated) ?? validated;
    const survivor = await repositories.survivor.update(req.params.id, version, modified);
    await hooks.survivors.afterUpdate?.(survivor);
    res.json(survivor);
  } catch (error) {
    next(error);
  }
});

// DELETE
survivorRouter.delete('/survivors/:id', async (req, res, next) => {
  try {
    await hooks.survivors.beforeDelete?.(req.params.id);
    await repositories.survivor.delete(req.params.id);
    await hooks.survivors.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
