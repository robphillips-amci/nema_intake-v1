import { Router } from 'express';
import { ChildcareEnrollmentSchema, CreateChildcareEnrollmentSchema, UpdateChildcareEnrollmentSchema } from '../schemas/ChildcareEnrollment.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const childcareenrollmentRouter = Router();

// CREATE
childcareenrollmentRouter.post('/childcareenrollments', async (req, res, next) => {
  try {
    const validated = CreateChildcareEnrollmentSchema.parse(req.body);
    const modified = await hooks.childcareenrollments.beforeCreate?.(validated) ?? validated;
    const childcareenrollment = await repositories.childcareenrollment.create(modified);
    await hooks.childcareenrollments.afterCreate?.(childcareenrollment);
    res.status(201).json(childcareenrollment);
  } catch (error) {
    next(error);
  }
});

// READ ALL
childcareenrollmentRouter.get('/childcareenrollments', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.childcareenrollment.findAll({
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
childcareenrollmentRouter.get('/childcareenrollments/:id', async (req, res, next) => {
  try {
    const childcareenrollment = await repositories.childcareenrollment.findById(req.params.id);
    if (!childcareenrollment) {
      return res.status(404).json({ error: 'ChildcareEnrollment not found' });
    }
    res.json(childcareenrollment);
  } catch (error) {
    next(error);
  }
});

// UPDATE
childcareenrollmentRouter.patch('/childcareenrollments/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateChildcareEnrollmentSchema.parse(data);
    const modified = await hooks.childcareenrollments.beforeUpdate?.(req.params.id, validated) ?? validated;
    const childcareenrollment = await repositories.childcareenrollment.update(req.params.id, version, modified);
    await hooks.childcareenrollments.afterUpdate?.(childcareenrollment);
    res.json(childcareenrollment);
  } catch (error) {
    next(error);
  }
});

// DELETE
childcareenrollmentRouter.delete('/childcareenrollments/:id', async (req, res, next) => {
  try {
    await hooks.childcareenrollments.beforeDelete?.(req.params.id);
    await repositories.childcareenrollment.delete(req.params.id);
    await hooks.childcareenrollments.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/enrolled', async (req, res) => {
    // TODO: Implement enrolled transition for childcareenrollment
    // Required fields: none
    // Validate transition from waitlisted to enrolled
    const { id } = req.params;
    res.json({ id, state: 'enrolled', ...req.body });
  });

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for childcareenrollment
    // Required fields: none
    // Validate transition from enrolled to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/inactive_summer_break', async (req, res) => {
    // TODO: Implement inactive_summer_break transition for childcareenrollment
    // Required fields: none
    // Validate transition from active to inactive_summer_break
    const { id } = req.params;
    res.json({ id, state: 'inactive_summer_break', ...req.body });
  });

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for childcareenrollment
    // Required fields: none
    // Validate transition from inactive_summer_break to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for childcareenrollment
    // Required fields: none
    // Validate transition from active to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/withdrawn', async (req, res) => {
    // TODO: Implement withdrawn transition for childcareenrollment
    // Required fields: none
    // Validate transition from active to withdrawn
    const { id } = req.params;
    res.json({ id, state: 'withdrawn', ...req.body });
  });

  childcareenrollmentRouter.post('/childcareenrollments/:id/transitions/terminated', async (req, res) => {
    // TODO: Implement terminated transition for childcareenrollment
    // Required fields: none
    // Validate transition from active to terminated
    const { id } = req.params;
    res.json({ id, state: 'terminated', ...req.body });
  });