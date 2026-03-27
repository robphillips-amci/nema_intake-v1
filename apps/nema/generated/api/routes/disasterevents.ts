import { Router } from 'express';
import { DisasterEventSchema, CreateDisasterEventSchema, UpdateDisasterEventSchema } from '../schemas/DisasterEvent.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const disastereventRouter = Router();

// CREATE
disastereventRouter.post('/disasterevents', async (req, res, next) => {
  try {
    const validated = CreateDisasterEventSchema.parse(req.body);
    const modified = await hooks.disasterevents.beforeCreate?.(validated) ?? validated;
    const disasterevent = await repositories.disasterevent.create(modified);
    await hooks.disasterevents.afterCreate?.(disasterevent);
    res.status(201).json(disasterevent);
  } catch (error) {
    next(error);
  }
});

// READ ALL
disastereventRouter.get('/disasterevents', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.disasterevent.findAll({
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
disastereventRouter.get('/disasterevents/:id', async (req, res, next) => {
  try {
    const disasterevent = await repositories.disasterevent.findById(req.params.id);
    if (!disasterevent) {
      return res.status(404).json({ error: 'DisasterEvent not found' });
    }
    res.json(disasterevent);
  } catch (error) {
    next(error);
  }
});

// UPDATE
disastereventRouter.patch('/disasterevents/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateDisasterEventSchema.parse(data);
    const modified = await hooks.disasterevents.beforeUpdate?.(req.params.id, validated) ?? validated;
    const disasterevent = await repositories.disasterevent.update(req.params.id, version, modified);
    await hooks.disasterevents.afterUpdate?.(disasterevent);
    res.json(disasterevent);
  } catch (error) {
    next(error);
  }
});

// DELETE
disastereventRouter.delete('/disasterevents/:id', async (req, res, next) => {
  try {
    await hooks.disasterevents.beforeDelete?.(req.params.id);
    await repositories.disasterevent.delete(req.params.id);
    await hooks.disasterevents.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  disastereventRouter.post('/disasterevents/:id/transitions/intake_closed', async (req, res) => {
    // TODO: Implement intake_closed transition for disasterevent
    // Required fields: none
    // Validate transition from intake_open to intake_closed
    const { id } = req.params;
    res.json({ id, state: 'intake_closed', ...req.body });
  });

  disastereventRouter.post('/disasterevents/:id/transitions/assistance_active', async (req, res) => {
    // TODO: Implement assistance_active transition for disasterevent
    // Required fields: none
    // Validate transition from intake_closed to assistance_active
    const { id } = req.params;
    res.json({ id, state: 'assistance_active', ...req.body });
  });

  disastereventRouter.post('/disasterevents/:id/transitions/close', async (req, res) => {
    // TODO: Implement close transition for disasterevent
    // Required fields: none
    // Validate transition from assistance_active to closed
    const { id } = req.params;
    res.json({ id, state: 'closed', ...req.body });
  });

  disastereventRouter.post('/disasterevents/:id/transitions/assistance_active', async (req, res) => {
    // TODO: Implement assistance_active transition for disasterevent
    // Required fields: none
    // Validate transition from intake_open to assistance_active
    const { id } = req.params;
    res.json({ id, state: 'assistance_active', ...req.body });
  });