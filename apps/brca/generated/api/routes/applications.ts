import { Router } from 'express';
import { ApplicationSchema, CreateApplicationSchema, UpdateApplicationSchema } from '../schemas/Application.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const applicationRouter = Router();

// CREATE
applicationRouter.post('/applications', async (req, res, next) => {
  try {
    const validated = CreateApplicationSchema.parse(req.body);
    const modified = await hooks.applications.beforeCreate?.(validated) ?? validated;
    const application = await repositories.application.create(modified);
    await hooks.applications.afterCreate?.(application);
    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
});

// READ ALL
applicationRouter.get('/applications', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.application.findAll({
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
applicationRouter.get('/applications/:id', async (req, res, next) => {
  try {
    const application = await repositories.application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    next(error);
  }
});

// UPDATE
applicationRouter.patch('/applications/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateApplicationSchema.parse(data);
    const modified = await hooks.applications.beforeUpdate?.(req.params.id, validated) ?? validated;
    const application = await repositories.application.update(req.params.id, version, modified);
    await hooks.applications.afterUpdate?.(application);
    res.json(application);
  } catch (error) {
    next(error);
  }
});

// DELETE
applicationRouter.delete('/applications/:id', async (req, res, next) => {
  try {
    await hooks.applications.beforeDelete?.(req.params.id);
    await repositories.application.delete(req.params.id);
    await hooks.applications.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  applicationRouter.post('/applications/:id/transitions/submitted', async (req, res) => {
    // TODO: Implement submitted transition for application
    // Required fields: none
    // Validate transition from draft to submitted
    const { id } = req.params;
    res.json({ id, state: 'submitted', ...req.body });
  });

  applicationRouter.post('/applications/:id/transitions/under_review', async (req, res) => {
    // TODO: Implement under_review transition for application
    // Required fields: none
    // Validate transition from submitted to under_review
    const { id } = req.params;
    res.json({ id, state: 'under_review', ...req.body });
  });

  applicationRouter.post('/applications/:id/transitions/documents_needed', async (req, res) => {
    // TODO: Implement documents_needed transition for application
    // Required fields: none
    // Validate transition from under_review to documents_needed
    const { id } = req.params;
    res.json({ id, state: 'documents_needed', ...req.body });
  });

  applicationRouter.post('/applications/:id/transitions/under_review', async (req, res) => {
    // TODO: Implement under_review transition for application
    // Required fields: none
    // Validate transition from documents_needed to under_review
    const { id } = req.params;
    res.json({ id, state: 'under_review', ...req.body });
  });

  applicationRouter.post('/applications/:id/transitions/eligibility_determined', async (req, res) => {
    // TODO: Implement eligibility_determined transition for application
    // Required fields: none
    // Validate transition from under_review to eligibility_determined
    const { id } = req.params;
    res.json({ id, state: 'eligibility_determined', ...req.body });
  });

  applicationRouter.post('/applications/:id/transitions/approve', async (req, res) => {
    // TODO: Implement approve transition for application
    // Required fields: none
    // Validate transition from eligibility_determined to approved
    const { id } = req.params;
    res.json({ id, state: 'approved', ...req.body });
  });

  applicationRouter.post('/applications/:id/transitions/denied', async (req, res) => {
    // TODO: Implement denied transition for application
    // Required fields: none
    // Validate transition from eligibility_determined to denied
    const { id } = req.params;
    res.json({ id, state: 'denied', ...req.body });
  });