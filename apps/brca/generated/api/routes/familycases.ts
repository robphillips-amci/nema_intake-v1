import { Router } from 'express';
import { FamilyCaseSchema, CreateFamilyCaseSchema, UpdateFamilyCaseSchema } from '../schemas/FamilyCase.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const familycaseRouter = Router();

// CREATE
familycaseRouter.post('/familycases', async (req, res, next) => {
  try {
    const validated = CreateFamilyCaseSchema.parse(req.body);
    const modified = await hooks.familycases.beforeCreate?.(validated) ?? validated;
    const familycase = await repositories.familycase.create(modified);
    await hooks.familycases.afterCreate?.(familycase);
    res.status(201).json(familycase);
  } catch (error) {
    next(error);
  }
});

// READ ALL
familycaseRouter.get('/familycases', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.familycase.findAll({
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
familycaseRouter.get('/familycases/:id', async (req, res, next) => {
  try {
    const familycase = await repositories.familycase.findById(req.params.id);
    if (!familycase) {
      return res.status(404).json({ error: 'FamilyCase not found' });
    }
    res.json(familycase);
  } catch (error) {
    next(error);
  }
});

// UPDATE
familycaseRouter.patch('/familycases/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateFamilyCaseSchema.parse(data);
    const modified = await hooks.familycases.beforeUpdate?.(req.params.id, validated) ?? validated;
    const familycase = await repositories.familycase.update(req.params.id, version, modified);
    await hooks.familycases.afterUpdate?.(familycase);
    res.json(familycase);
  } catch (error) {
    next(error);
  }
});

// DELETE
familycaseRouter.delete('/familycases/:id', async (req, res, next) => {
  try {
    await hooks.familycases.beforeDelete?.(req.params.id);
    await repositories.familycase.delete(req.params.id);
    await hooks.familycases.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  familycaseRouter.post('/familycases/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for familycase
    // Required fields: none
    // Validate transition from intake to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  familycaseRouter.post('/familycases/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for familycase
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  familycaseRouter.post('/familycases/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for familycase
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  familycaseRouter.post('/familycases/:id/transitions/closed_successful', async (req, res) => {
    // TODO: Implement closed_successful transition for familycase
    // Required fields: none
    // Validate transition from active to closed_successful
    const { id } = req.params;
    res.json({ id, state: 'closed_successful', ...req.body });
  });

  familycaseRouter.post('/familycases/:id/transitions/closed_unsuccessful', async (req, res) => {
    // TODO: Implement closed_unsuccessful transition for familycase
    // Required fields: none
    // Validate transition from active to closed_unsuccessful
    const { id } = req.params;
    res.json({ id, state: 'closed_unsuccessful', ...req.body });
  });

  familycaseRouter.post('/familycases/:id/transitions/closed_moved', async (req, res) => {
    // TODO: Implement closed_moved transition for familycase
    // Required fields: none
    // Validate transition from active to closed_moved
    const { id } = req.params;
    res.json({ id, state: 'closed_moved', ...req.body });
  });

  familycaseRouter.post('/familycases/:id/transitions/closed_unresponsive', async (req, res) => {
    // TODO: Implement closed_unresponsive transition for familycase
    // Required fields: none
    // Validate transition from active to closed_unresponsive
    const { id } = req.params;
    res.json({ id, state: 'closed_unresponsive', ...req.body });
  });