import { Router } from 'express';
import { PersonnelSchema, CreatePersonnelSchema, UpdatePersonnelSchema } from '../schemas/Personnel.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const personnelRouter = Router();

// CREATE
personnelRouter.post('/personnel', async (req, res, next) => {
  try {
    const validated = CreatePersonnelSchema.parse(req.body);
    const modified = await hooks.personnel.beforeCreate?.(validated) ?? validated;
    const personnel = await repositories.personnel.create(modified);
    await hooks.personnel.afterCreate?.(personnel);
    res.status(201).json(personnel);
  } catch (error) {
    next(error);
  }
});

// READ ALL
personnelRouter.get('/personnel', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.personnel.findAll({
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
personnelRouter.get('/personnel/:id', async (req, res, next) => {
  try {
    const personnel = await repositories.personnel.findById(req.params.id);
    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }
    res.json(personnel);
  } catch (error) {
    next(error);
  }
});

// UPDATE
personnelRouter.patch('/personnel/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdatePersonnelSchema.parse(data);
    const modified = await hooks.personnel.beforeUpdate?.(req.params.id, validated) ?? validated;
    const personnel = await repositories.personnel.update(req.params.id, version, modified);
    await hooks.personnel.afterUpdate?.(personnel);
    res.json(personnel);
  } catch (error) {
    next(error);
  }
});

// DELETE
personnelRouter.delete('/personnel/:id', async (req, res, next) => {
  try {
    await hooks.personnel.beforeDelete?.(req.params.id);
    await repositories.personnel.delete(req.params.id);
    await hooks.personnel.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  personnelRouter.post('/personnel/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for personnel
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  personnelRouter.post('/personnel/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for personnel
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  personnelRouter.post('/personnel/:id/transitions/terminated', async (req, res) => {
    // TODO: Implement terminated transition for personnel
    // Required fields: none
    // Validate transition from active to terminated
    const { id } = req.params;
    res.json({ id, state: 'terminated', ...req.body });
  });

  personnelRouter.post('/personnel/:id/transitions/terminated', async (req, res) => {
    // TODO: Implement terminated transition for personnel
    // Required fields: none
    // Validate transition from inactive to terminated
    const { id } = req.params;
    res.json({ id, state: 'terminated', ...req.body });
  });
  personnelRouter.get('/personnel/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for personnel
    const { id } = req.params;
    res.json([]);
  });