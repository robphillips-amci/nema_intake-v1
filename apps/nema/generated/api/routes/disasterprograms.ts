import { Router } from 'express';
import { DisasterProgramSchema, CreateDisasterProgramSchema, UpdateDisasterProgramSchema } from '../schemas/DisasterProgram.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const disasterprogramRouter = Router();

// CREATE
disasterprogramRouter.post('/disasterprograms', async (req, res, next) => {
  try {
    const validated = CreateDisasterProgramSchema.parse(req.body);
    const modified = await hooks.disasterprograms.beforeCreate?.(validated) ?? validated;
    const disasterprogram = await repositories.disasterprogram.create(modified);
    await hooks.disasterprograms.afterCreate?.(disasterprogram);
    res.status(201).json(disasterprogram);
  } catch (error) {
    next(error);
  }
});

// READ ALL
disasterprogramRouter.get('/disasterprograms', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.disasterprogram.findAll({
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
disasterprogramRouter.get('/disasterprograms/:id', async (req, res, next) => {
  try {
    const disasterprogram = await repositories.disasterprogram.findById(req.params.id);
    if (!disasterprogram) {
      return res.status(404).json({ error: 'DisasterProgram not found' });
    }
    res.json(disasterprogram);
  } catch (error) {
    next(error);
  }
});

// UPDATE
disasterprogramRouter.patch('/disasterprograms/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateDisasterProgramSchema.parse(data);
    const modified = await hooks.disasterprograms.beforeUpdate?.(req.params.id, validated) ?? validated;
    const disasterprogram = await repositories.disasterprogram.update(req.params.id, version, modified);
    await hooks.disasterprograms.afterUpdate?.(disasterprogram);
    res.json(disasterprogram);
  } catch (error) {
    next(error);
  }
});

// DELETE
disasterprogramRouter.delete('/disasterprograms/:id', async (req, res, next) => {
  try {
    await hooks.disasterprograms.beforeDelete?.(req.params.id);
    await repositories.disasterprogram.delete(req.params.id);
    await hooks.disasterprograms.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
