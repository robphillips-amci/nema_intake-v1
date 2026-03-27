import { Router } from 'express';
import { EligibilityDeterminationSchema, CreateEligibilityDeterminationSchema, UpdateEligibilityDeterminationSchema } from '../schemas/EligibilityDetermination.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const eligibilitydeterminationRouter = Router();

// CREATE
eligibilitydeterminationRouter.post('/eligibilitydeterminations', async (req, res, next) => {
  try {
    const validated = CreateEligibilityDeterminationSchema.parse(req.body);
    const modified = await hooks.eligibilitydeterminations.beforeCreate?.(validated) ?? validated;
    const eligibilitydetermination = await repositories.eligibilitydetermination.create(modified);
    await hooks.eligibilitydeterminations.afterCreate?.(eligibilitydetermination);
    res.status(201).json(eligibilitydetermination);
  } catch (error) {
    next(error);
  }
});

// READ ALL
eligibilitydeterminationRouter.get('/eligibilitydeterminations', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.eligibilitydetermination.findAll({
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
eligibilitydeterminationRouter.get('/eligibilitydeterminations/:id', async (req, res, next) => {
  try {
    const eligibilitydetermination = await repositories.eligibilitydetermination.findById(req.params.id);
    if (!eligibilitydetermination) {
      return res.status(404).json({ error: 'EligibilityDetermination not found' });
    }
    res.json(eligibilitydetermination);
  } catch (error) {
    next(error);
  }
});

// UPDATE
eligibilitydeterminationRouter.patch('/eligibilitydeterminations/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateEligibilityDeterminationSchema.parse(data);
    const modified = await hooks.eligibilitydeterminations.beforeUpdate?.(req.params.id, validated) ?? validated;
    const eligibilitydetermination = await repositories.eligibilitydetermination.update(req.params.id, version, modified);
    await hooks.eligibilitydeterminations.afterUpdate?.(eligibilitydetermination);
    res.json(eligibilitydetermination);
  } catch (error) {
    next(error);
  }
});

// DELETE
eligibilitydeterminationRouter.delete('/eligibilitydeterminations/:id', async (req, res, next) => {
  try {
    await hooks.eligibilitydeterminations.beforeDelete?.(req.params.id);
    await repositories.eligibilitydetermination.delete(req.params.id);
    await hooks.eligibilitydeterminations.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  eligibilitydeterminationRouter.post('/eligibilitydeterminations/:id/transitions/eligible,not_eligible,pending_documents', async (req, res) => {
    // TODO: Implement eligible,not_eligible,pending_documents transition for eligibilitydetermination
    // Required fields: none
    // Validate transition from pending_verification to eligible,not_eligible,pending_documents
    const { id } = req.params;
    res.json({ id, state: 'eligible,not_eligible,pending_documents', ...req.body });
  });

  eligibilitydeterminationRouter.post('/eligibilitydeterminations/:id/transitions/pending_verification,not_eligible', async (req, res) => {
    // TODO: Implement pending_verification,not_eligible transition for eligibilitydetermination
    // Required fields: none
    // Validate transition from pending_documents to pending_verification,not_eligible
    const { id } = req.params;
    res.json({ id, state: 'pending_verification,not_eligible', ...req.body });
  });

  eligibilitydeterminationRouter.post('/eligibilitydeterminations/:id/transitions/eligible,not_eligible', async (req, res) => {
    // TODO: Implement eligible,not_eligible transition for eligibilitydetermination
    // Required fields: none
    // Validate transition from conditionally_eligible to eligible,not_eligible
    const { id } = req.params;
    res.json({ id, state: 'eligible,not_eligible', ...req.body });
  });

  eligibilitydeterminationRouter.post('/eligibilitydeterminations/:id/transitions/expired,not_eligible', async (req, res) => {
    // TODO: Implement expired,not_eligible transition for eligibilitydetermination
    // Required fields: none
    // Validate transition from eligible to expired,not_eligible
    const { id } = req.params;
    res.json({ id, state: 'expired,not_eligible', ...req.body });
  });

  eligibilitydeterminationRouter.post('/eligibilitydeterminations/:id/transitions/pending_verification', async (req, res) => {
    // TODO: Implement pending_verification transition for eligibilitydetermination
    // Required fields: none
    // Validate transition from not_eligible to pending_verification
    const { id } = req.params;
    res.json({ id, state: 'pending_verification', ...req.body });
  });

  eligibilitydeterminationRouter.post('/eligibilitydeterminations/:id/transitions/pending_verification', async (req, res) => {
    // TODO: Implement pending_verification transition for eligibilitydetermination
    // Required fields: none
    // Validate transition from expired to pending_verification
    const { id } = req.params;
    res.json({ id, state: 'pending_verification', ...req.body });
  });