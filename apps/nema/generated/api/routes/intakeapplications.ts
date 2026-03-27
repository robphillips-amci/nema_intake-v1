import { Router } from 'express';
import { IntakeApplicationSchema, CreateIntakeApplicationSchema, UpdateIntakeApplicationSchema } from '../schemas/IntakeApplication.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const intakeapplicationRouter = Router();

// CREATE
intakeapplicationRouter.post('/intakeapplications', async (req, res, next) => {
  try {
    const validated = CreateIntakeApplicationSchema.parse(req.body);
    const modified = await hooks.intakeapplications.beforeCreate?.(validated) ?? validated;
    const intakeapplication = await repositories.intakeapplication.create(modified);
    await hooks.intakeapplications.afterCreate?.(intakeapplication);
    res.status(201).json(intakeapplication);
  } catch (error) {
    next(error);
  }
});

// READ ALL
intakeapplicationRouter.get('/intakeapplications', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.intakeapplication.findAll({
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
intakeapplicationRouter.get('/intakeapplications/:id', async (req, res, next) => {
  try {
    const intakeapplication = await repositories.intakeapplication.findById(req.params.id);
    if (!intakeapplication) {
      return res.status(404).json({ error: 'IntakeApplication not found' });
    }
    res.json(intakeapplication);
  } catch (error) {
    next(error);
  }
});

// UPDATE
intakeapplicationRouter.patch('/intakeapplications/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateIntakeApplicationSchema.parse(data);
    const modified = await hooks.intakeapplications.beforeUpdate?.(req.params.id, validated) ?? validated;
    const intakeapplication = await repositories.intakeapplication.update(req.params.id, version, modified);
    await hooks.intakeapplications.afterUpdate?.(intakeapplication);
    res.json(intakeapplication);
  } catch (error) {
    next(error);
  }
});

// DELETE
intakeapplicationRouter.delete('/intakeapplications/:id', async (req, res, next) => {
  try {
    await hooks.intakeapplications.beforeDelete?.(req.params.id);
    await repositories.intakeapplication.delete(req.params.id);
    await hooks.intakeapplications.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  intakeapplicationRouter.post('/intakeapplications/:id/transitions/submitted', async (req, res) => {
    // TODO: Implement submitted transition for intakeapplication
    // Required fields: none
    // Validate transition from in_progress to submitted
    const { id } = req.params;
    res.json({ id, state: 'submitted', ...req.body });
  });

  intakeapplicationRouter.post('/intakeapplications/:id/transitions/processing', async (req, res) => {
    // TODO: Implement processing transition for intakeapplication
    // Required fields: none
    // Validate transition from submitted to processing
    const { id } = req.params;
    res.json({ id, state: 'processing', ...req.body });
  });

  intakeapplicationRouter.post('/intakeapplications/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for intakeapplication
    // Required fields: none
    // Validate transition from processing to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  intakeapplicationRouter.post('/intakeapplications/:id/transitions/abandoned', async (req, res) => {
    // TODO: Implement abandoned transition for intakeapplication
    // Required fields: none
    // Validate transition from in_progress to abandoned
    const { id } = req.params;
    res.json({ id, state: 'abandoned', ...req.body });
  });