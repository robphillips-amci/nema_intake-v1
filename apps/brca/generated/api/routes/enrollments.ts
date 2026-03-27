import { Router } from 'express';
import { EnrollmentSchema, CreateEnrollmentSchema, UpdateEnrollmentSchema } from '../schemas/Enrollment.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const enrollmentRouter = Router();

// CREATE
enrollmentRouter.post('/enrollments', async (req, res, next) => {
  try {
    const validated = CreateEnrollmentSchema.parse(req.body);
    const modified = await hooks.enrollments.beforeCreate?.(validated) ?? validated;
    const enrollment = await repositories.enrollment.create(modified);
    await hooks.enrollments.afterCreate?.(enrollment);
    res.status(201).json(enrollment);
  } catch (error) {
    next(error);
  }
});

// READ ALL
enrollmentRouter.get('/enrollments', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.enrollment.findAll({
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
enrollmentRouter.get('/enrollments/:id', async (req, res, next) => {
  try {
    const enrollment = await repositories.enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    res.json(enrollment);
  } catch (error) {
    next(error);
  }
});

// UPDATE
enrollmentRouter.patch('/enrollments/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateEnrollmentSchema.parse(data);
    const modified = await hooks.enrollments.beforeUpdate?.(req.params.id, validated) ?? validated;
    const enrollment = await repositories.enrollment.update(req.params.id, version, modified);
    await hooks.enrollments.afterUpdate?.(enrollment);
    res.json(enrollment);
  } catch (error) {
    next(error);
  }
});

// DELETE
enrollmentRouter.delete('/enrollments/:id', async (req, res, next) => {
  try {
    await hooks.enrollments.beforeDelete?.(req.params.id);
    await repositories.enrollment.delete(req.params.id);
    await hooks.enrollments.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  enrollmentRouter.post('/enrollments/:id/transitions/enrolled', async (req, res) => {
    // TODO: Implement enrolled transition for enrollment
    // Required fields: none
    // Validate transition from waitlisted to enrolled
    const { id } = req.params;
    res.json({ id, state: 'enrolled', ...req.body });
  });

  enrollmentRouter.post('/enrollments/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for enrollment
    // Required fields: none
    // Validate transition from enrolled to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  enrollmentRouter.post('/enrollments/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for enrollment
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  enrollmentRouter.post('/enrollments/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for enrollment
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  enrollmentRouter.post('/enrollments/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for enrollment
    // Required fields: none
    // Validate transition from active to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  enrollmentRouter.post('/enrollments/:id/transitions/withdrawn', async (req, res) => {
    // TODO: Implement withdrawn transition for enrollment
    // Required fields: none
    // Validate transition from active to withdrawn
    const { id } = req.params;
    res.json({ id, state: 'withdrawn', ...req.body });
  });

  enrollmentRouter.post('/enrollments/:id/transitions/terminated', async (req, res) => {
    // TODO: Implement terminated transition for enrollment
    // Required fields: none
    // Validate transition from active to terminated
    const { id } = req.params;
    res.json({ id, state: 'terminated', ...req.body });
  });