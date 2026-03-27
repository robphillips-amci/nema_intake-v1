import { Router } from 'express';
import { SpecialConsiderationSchema, CreateSpecialConsiderationSchema, UpdateSpecialConsiderationSchema } from '../schemas/SpecialConsideration.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const specialconsiderationRouter = Router();

// CREATE
specialconsiderationRouter.post('/specialconsiderations', async (req, res, next) => {
  try {
    const validated = CreateSpecialConsiderationSchema.parse(req.body);
    const modified = await hooks.specialconsiderations.beforeCreate?.(validated) ?? validated;
    const specialconsideration = await repositories.specialconsideration.create(modified);
    await hooks.specialconsiderations.afterCreate?.(specialconsideration);
    res.status(201).json(specialconsideration);
  } catch (error) {
    next(error);
  }
});

// READ ALL
specialconsiderationRouter.get('/specialconsiderations', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.specialconsideration.findAll({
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
specialconsiderationRouter.get('/specialconsiderations/:id', async (req, res, next) => {
  try {
    const specialconsideration = await repositories.specialconsideration.findById(req.params.id);
    if (!specialconsideration) {
      return res.status(404).json({ error: 'SpecialConsideration not found' });
    }
    res.json(specialconsideration);
  } catch (error) {
    next(error);
  }
});

// UPDATE
specialconsiderationRouter.patch('/specialconsiderations/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateSpecialConsiderationSchema.parse(data);
    const modified = await hooks.specialconsiderations.beforeUpdate?.(req.params.id, validated) ?? validated;
    const specialconsideration = await repositories.specialconsideration.update(req.params.id, version, modified);
    await hooks.specialconsiderations.afterUpdate?.(specialconsideration);
    res.json(specialconsideration);
  } catch (error) {
    next(error);
  }
});

// DELETE
specialconsiderationRouter.delete('/specialconsiderations/:id', async (req, res, next) => {
  try {
    await hooks.specialconsiderations.beforeDelete?.(req.params.id);
    await repositories.specialconsideration.delete(req.params.id);
    await hooks.specialconsiderations.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  specialconsiderationRouter.post('/specialconsiderations/:id/transitions/under_review', async (req, res) => {
    // TODO: Implement under_review transition for specialconsideration
    // Required fields: none
    // Validate transition from flagged to under_review
    const { id } = req.params;
    res.json({ id, state: 'under_review', ...req.body });
  });

  specialconsiderationRouter.post('/specialconsiderations/:id/transitions/cleared', async (req, res) => {
    // TODO: Implement cleared transition for specialconsideration
    // Required fields: none
    // Validate transition from under_review to cleared
    const { id } = req.params;
    res.json({ id, state: 'cleared', ...req.body });
  });

  specialconsiderationRouter.post('/specialconsiderations/:id/transitions/requires_action', async (req, res) => {
    // TODO: Implement requires_action transition for specialconsideration
    // Required fields: none
    // Validate transition from under_review to requires_action
    const { id } = req.params;
    res.json({ id, state: 'requires_action', ...req.body });
  });

  specialconsiderationRouter.post('/specialconsiderations/:id/transitions/under_review', async (req, res) => {
    // TODO: Implement under_review transition for specialconsideration
    // Required fields: none
    // Validate transition from requires_action to under_review
    const { id } = req.params;
    res.json({ id, state: 'under_review', ...req.body });
  });

  specialconsiderationRouter.post('/specialconsiderations/:id/transitions/cleared', async (req, res) => {
    // TODO: Implement cleared transition for specialconsideration
    // Required fields: none
    // Validate transition from requires_action to cleared
    const { id } = req.params;
    res.json({ id, state: 'cleared', ...req.body });
  });
  specialconsiderationRouter.get('/specialconsiderations/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for specialconsideration
    const { id } = req.params;
    res.json([]);
  });