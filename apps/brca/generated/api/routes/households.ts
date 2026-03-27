import { Router } from 'express';
import { HouseholdSchema, CreateHouseholdSchema, UpdateHouseholdSchema } from '../schemas/Household.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const householdRouter = Router();

// CREATE
householdRouter.post('/households', async (req, res, next) => {
  try {
    const validated = CreateHouseholdSchema.parse(req.body);
    const modified = await hooks.households.beforeCreate?.(validated) ?? validated;
    const household = await repositories.household.create(modified);
    await hooks.households.afterCreate?.(household);
    res.status(201).json(household);
  } catch (error) {
    next(error);
  }
});

// READ ALL
householdRouter.get('/households', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.household.findAll({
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
householdRouter.get('/households/:id', async (req, res, next) => {
  try {
    const household = await repositories.household.findById(req.params.id);
    if (!household) {
      return res.status(404).json({ error: 'Household not found' });
    }
    res.json(household);
  } catch (error) {
    next(error);
  }
});

// UPDATE
householdRouter.patch('/households/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateHouseholdSchema.parse(data);
    const modified = await hooks.households.beforeUpdate?.(req.params.id, validated) ?? validated;
    const household = await repositories.household.update(req.params.id, version, modified);
    await hooks.households.afterUpdate?.(household);
    res.json(household);
  } catch (error) {
    next(error);
  }
});

// DELETE
householdRouter.delete('/households/:id', async (req, res, next) => {
  try {
    await hooks.households.beforeDelete?.(req.params.id);
    await repositories.household.delete(req.params.id);
    await hooks.households.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  householdRouter.post('/households/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for household
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  householdRouter.post('/households/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for household
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  householdRouter.post('/households/:id/transitions/archive', async (req, res) => {
    // TODO: Implement archive transition for household
    // Required fields: none
    // Validate transition from inactive to archived
    const { id } = req.params;
    res.json({ id, state: 'archived', ...req.body });
  });