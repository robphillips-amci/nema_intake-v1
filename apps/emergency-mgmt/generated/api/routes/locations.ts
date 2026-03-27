import { Router } from 'express';
import { LocationSchema, CreateLocationSchema, UpdateLocationSchema } from '../schemas/Location.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const locationRouter = Router();

// CREATE
locationRouter.post('/locations', async (req, res, next) => {
  try {
    const validated = CreateLocationSchema.parse(req.body);
    const modified = await hooks.locations.beforeCreate?.(validated) ?? validated;
    const location = await repositories.location.create(modified);
    await hooks.locations.afterCreate?.(location);
    res.status(201).json(location);
  } catch (error) {
    next(error);
  }
});

// READ ALL
locationRouter.get('/locations', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.location.findAll({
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
locationRouter.get('/locations/:id', async (req, res, next) => {
  try {
    const location = await repositories.location.findById(req.params.id);
    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.json(location);
  } catch (error) {
    next(error);
  }
});

// UPDATE
locationRouter.patch('/locations/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateLocationSchema.parse(data);
    const modified = await hooks.locations.beforeUpdate?.(req.params.id, validated) ?? validated;
    const location = await repositories.location.update(req.params.id, version, modified);
    await hooks.locations.afterUpdate?.(location);
    res.json(location);
  } catch (error) {
    next(error);
  }
});

// DELETE
locationRouter.delete('/locations/:id', async (req, res, next) => {
  try {
    await hooks.locations.beforeDelete?.(req.params.id);
    await repositories.location.delete(req.params.id);
    await hooks.locations.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  locationRouter.post('/locations/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for location
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  locationRouter.post('/locations/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for location
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });
  locationRouter.get('/locations/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for location
    const { id } = req.params;
    res.json([]);
  });