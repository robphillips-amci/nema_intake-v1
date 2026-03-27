import { Router } from 'express';
import { ResponderSchema, CreateResponderSchema, UpdateResponderSchema } from '../schemas/Responder.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const responderRouter = Router();

// CREATE
responderRouter.post('/responders', async (req, res, next) => {
  try {
    const validated = CreateResponderSchema.parse(req.body);
    const modified = await hooks.responders.beforeCreate?.(validated) ?? validated;
    const responder = await repositories.responder.create(modified);
    await hooks.responders.afterCreate?.(responder);
    res.status(201).json(responder);
  } catch (error) {
    next(error);
  }
});

// READ ALL
responderRouter.get('/responders', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.responder.findAll({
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
responderRouter.get('/responders/:id', async (req, res, next) => {
  try {
    const responder = await repositories.responder.findById(req.params.id);
    if (!responder) {
      return res.status(404).json({ error: 'Responder not found' });
    }
    res.json(responder);
  } catch (error) {
    next(error);
  }
});

// UPDATE
responderRouter.patch('/responders/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateResponderSchema.parse(data);
    const modified = await hooks.responders.beforeUpdate?.(req.params.id, validated) ?? validated;
    const responder = await repositories.responder.update(req.params.id, version, modified);
    await hooks.responders.afterUpdate?.(responder);
    res.json(responder);
  } catch (error) {
    next(error);
  }
});

// DELETE
responderRouter.delete('/responders/:id', async (req, res, next) => {
  try {
    await hooks.responders.beforeDelete?.(req.params.id);
    await repositories.responder.delete(req.params.id);
    await hooks.responders.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  responderRouter.post('/responders/:id/transitions/on_leave', async (req, res) => {
    // TODO: Implement on_leave transition for responder
    // Required fields: none
    // Validate transition from active to on_leave
    const { id } = req.params;
    res.json({ id, state: 'on_leave', ...req.body });
  });

  responderRouter.post('/responders/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for responder
    // Required fields: none
    // Validate transition from on_leave to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  responderRouter.post('/responders/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for responder
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  responderRouter.post('/responders/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for responder
    // Required fields: none
    // Validate transition from on_leave to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  responderRouter.post('/responders/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for responder
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });
  responderRouter.get('/responders/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for responder
    const { id } = req.params;
    res.json([]);
  });