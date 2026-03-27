import { Router } from 'express';
import { FacilitySchema, CreateFacilitySchema, UpdateFacilitySchema } from '../schemas/Facility.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const facilityRouter = Router();

// CREATE
facilityRouter.post('/facilities', async (req, res, next) => {
  try {
    const validated = CreateFacilitySchema.parse(req.body);
    const modified = await hooks.facilities.beforeCreate?.(validated) ?? validated;
    const facility = await repositories.facility.create(modified);
    await hooks.facilities.afterCreate?.(facility);
    res.status(201).json(facility);
  } catch (error) {
    next(error);
  }
});

// READ ALL
facilityRouter.get('/facilities', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.facility.findAll({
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
facilityRouter.get('/facilities/:id', async (req, res, next) => {
  try {
    const facility = await repositories.facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    res.json(facility);
  } catch (error) {
    next(error);
  }
});

// UPDATE
facilityRouter.patch('/facilities/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateFacilitySchema.parse(data);
    const modified = await hooks.facilities.beforeUpdate?.(req.params.id, validated) ?? validated;
    const facility = await repositories.facility.update(req.params.id, version, modified);
    await hooks.facilities.afterUpdate?.(facility);
    res.json(facility);
  } catch (error) {
    next(error);
  }
});

// DELETE
facilityRouter.delete('/facilities/:id', async (req, res, next) => {
  try {
    await hooks.facilities.beforeDelete?.(req.params.id);
    await repositories.facility.delete(req.params.id);
    await hooks.facilities.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  facilityRouter.post('/facilities/:id/transitions/damaged', async (req, res) => {
    // TODO: Implement damaged transition for facility
    // Required fields: none
    // Validate transition from active to damaged
    const { id } = req.params;
    res.json({ id, state: 'damaged', ...req.body });
  });

  facilityRouter.post('/facilities/:id/transitions/under_repair', async (req, res) => {
    // TODO: Implement under_repair transition for facility
    // Required fields: none
    // Validate transition from damaged to under_repair
    const { id } = req.params;
    res.json({ id, state: 'under_repair', ...req.body });
  });

  facilityRouter.post('/facilities/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for facility
    // Required fields: none
    // Validate transition from under_repair to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  facilityRouter.post('/facilities/:id/transitions/demolished', async (req, res) => {
    // TODO: Implement demolished transition for facility
    // Required fields: none
    // Validate transition from damaged to demolished
    const { id } = req.params;
    res.json({ id, state: 'demolished', ...req.body });
  });

  facilityRouter.post('/facilities/:id/transitions/demolished', async (req, res) => {
    // TODO: Implement demolished transition for facility
    // Required fields: none
    // Validate transition from under_repair to demolished
    const { id } = req.params;
    res.json({ id, state: 'demolished', ...req.body });
  });
  facilityRouter.get('/facilities/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for facility
    const { id } = req.params;
    res.json([]);
  });