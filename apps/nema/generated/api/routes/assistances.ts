import { Router } from 'express';
import { AssistanceSchema, CreateAssistanceSchema, UpdateAssistanceSchema } from '../schemas/Assistance.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const assistanceRouter = Router();

// CREATE
assistanceRouter.post('/assistances', async (req, res, next) => {
  try {
    const validated = CreateAssistanceSchema.parse(req.body);
    const modified = await hooks.assistances.beforeCreate?.(validated) ?? validated;
    const assistance = await repositories.assistance.create(modified);
    await hooks.assistances.afterCreate?.(assistance);
    res.status(201).json(assistance);
  } catch (error) {
    next(error);
  }
});

// READ ALL
assistanceRouter.get('/assistances', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.assistance.findAll({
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
assistanceRouter.get('/assistances/:id', async (req, res, next) => {
  try {
    const assistance = await repositories.assistance.findById(req.params.id);
    if (!assistance) {
      return res.status(404).json({ error: 'Assistance not found' });
    }
    res.json(assistance);
  } catch (error) {
    next(error);
  }
});

// UPDATE
assistanceRouter.patch('/assistances/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateAssistanceSchema.parse(data);
    const modified = await hooks.assistances.beforeUpdate?.(req.params.id, validated) ?? validated;
    const assistance = await repositories.assistance.update(req.params.id, version, modified);
    await hooks.assistances.afterUpdate?.(assistance);
    res.json(assistance);
  } catch (error) {
    next(error);
  }
});

// DELETE
assistanceRouter.delete('/assistances/:id', async (req, res, next) => {
  try {
    await hooks.assistances.beforeDelete?.(req.params.id);
    await repositories.assistance.delete(req.params.id);
    await hooks.assistances.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
