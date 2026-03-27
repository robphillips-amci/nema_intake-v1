import { Router } from 'express';
import { ServiceSchema, CreateServiceSchema, UpdateServiceSchema } from '../schemas/Service.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const serviceRouter = Router();

// CREATE
serviceRouter.post('/services', async (req, res, next) => {
  try {
    const validated = CreateServiceSchema.parse(req.body);
    const modified = await hooks.services.beforeCreate?.(validated) ?? validated;
    const service = await repositories.service.create(modified);
    await hooks.services.afterCreate?.(service);
    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
});

// READ ALL
serviceRouter.get('/services', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.service.findAll({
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
serviceRouter.get('/services/:id', async (req, res, next) => {
  try {
    const service = await repositories.service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    next(error);
  }
});

// UPDATE
serviceRouter.patch('/services/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateServiceSchema.parse(data);
    const modified = await hooks.services.beforeUpdate?.(req.params.id, validated) ?? validated;
    const service = await repositories.service.update(req.params.id, version, modified);
    await hooks.services.afterUpdate?.(service);
    res.json(service);
  } catch (error) {
    next(error);
  }
});

// DELETE
serviceRouter.delete('/services/:id', async (req, res, next) => {
  try {
    await hooks.services.beforeDelete?.(req.params.id);
    await repositories.service.delete(req.params.id);
    await hooks.services.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
