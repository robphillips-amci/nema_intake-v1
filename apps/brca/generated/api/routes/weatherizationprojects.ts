import { Router } from 'express';
import { WeatherizationProjectSchema, CreateWeatherizationProjectSchema, UpdateWeatherizationProjectSchema } from '../schemas/WeatherizationProject.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const weatherizationprojectRouter = Router();

// CREATE
weatherizationprojectRouter.post('/weatherizationprojects', async (req, res, next) => {
  try {
    const validated = CreateWeatherizationProjectSchema.parse(req.body);
    const modified = await hooks.weatherizationprojects.beforeCreate?.(validated) ?? validated;
    const weatherizationproject = await repositories.weatherizationproject.create(modified);
    await hooks.weatherizationprojects.afterCreate?.(weatherizationproject);
    res.status(201).json(weatherizationproject);
  } catch (error) {
    next(error);
  }
});

// READ ALL
weatherizationprojectRouter.get('/weatherizationprojects', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.weatherizationproject.findAll({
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
weatherizationprojectRouter.get('/weatherizationprojects/:id', async (req, res, next) => {
  try {
    const weatherizationproject = await repositories.weatherizationproject.findById(req.params.id);
    if (!weatherizationproject) {
      return res.status(404).json({ error: 'WeatherizationProject not found' });
    }
    res.json(weatherizationproject);
  } catch (error) {
    next(error);
  }
});

// UPDATE
weatherizationprojectRouter.patch('/weatherizationprojects/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateWeatherizationProjectSchema.parse(data);
    const modified = await hooks.weatherizationprojects.beforeUpdate?.(req.params.id, validated) ?? validated;
    const weatherizationproject = await repositories.weatherizationproject.update(req.params.id, version, modified);
    await hooks.weatherizationprojects.afterUpdate?.(weatherizationproject);
    res.json(weatherizationproject);
  } catch (error) {
    next(error);
  }
});

// DELETE
weatherizationprojectRouter.delete('/weatherizationprojects/:id', async (req, res, next) => {
  try {
    await hooks.weatherizationprojects.beforeDelete?.(req.params.id);
    await repositories.weatherizationproject.delete(req.params.id);
    await hooks.weatherizationprojects.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/audit_scheduled', async (req, res) => {
    // TODO: Implement audit_scheduled transition for weatherizationproject
    // Required fields: none
    // Validate transition from applied to audit_scheduled
    const { id } = req.params;
    res.json({ id, state: 'audit_scheduled', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/audited', async (req, res) => {
    // TODO: Implement audited transition for weatherizationproject
    // Required fields: none
    // Validate transition from audit_scheduled to audited
    const { id } = req.params;
    res.json({ id, state: 'audited', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/approve', async (req, res) => {
    // TODO: Implement approve transition for weatherizationproject
    // Required fields: none
    // Validate transition from audited to approved
    const { id } = req.params;
    res.json({ id, state: 'approved', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/contractor_assigned', async (req, res) => {
    // TODO: Implement contractor_assigned transition for weatherizationproject
    // Required fields: none
    // Validate transition from approved to contractor_assigned
    const { id } = req.params;
    res.json({ id, state: 'contractor_assigned', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/work_in_progress', async (req, res) => {
    // TODO: Implement work_in_progress transition for weatherizationproject
    // Required fields: none
    // Validate transition from contractor_assigned to work_in_progress
    const { id } = req.params;
    res.json({ id, state: 'work_in_progress', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/work_completed', async (req, res) => {
    // TODO: Implement work_completed transition for weatherizationproject
    // Required fields: none
    // Validate transition from work_in_progress to work_completed
    const { id } = req.params;
    res.json({ id, state: 'work_completed', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/qc_inspection_scheduled', async (req, res) => {
    // TODO: Implement qc_inspection_scheduled transition for weatherizationproject
    // Required fields: none
    // Validate transition from work_completed to qc_inspection_scheduled
    const { id } = req.params;
    res.json({ id, state: 'qc_inspection_scheduled', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/qc_passed', async (req, res) => {
    // TODO: Implement qc_passed transition for weatherizationproject
    // Required fields: none
    // Validate transition from qc_inspection_scheduled to qc_passed
    const { id } = req.params;
    res.json({ id, state: 'qc_passed', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/qc_failed', async (req, res) => {
    // TODO: Implement qc_failed transition for weatherizationproject
    // Required fields: none
    // Validate transition from qc_inspection_scheduled to qc_failed
    const { id } = req.params;
    res.json({ id, state: 'qc_failed', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/work_in_progress', async (req, res) => {
    // TODO: Implement work_in_progress transition for weatherizationproject
    // Required fields: none
    // Validate transition from qc_failed to work_in_progress
    const { id } = req.params;
    res.json({ id, state: 'work_in_progress', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/payment_approved', async (req, res) => {
    // TODO: Implement payment_approved transition for weatherizationproject
    // Required fields: none
    // Validate transition from qc_passed to payment_approved
    const { id } = req.params;
    res.json({ id, state: 'payment_approved', ...req.body });
  });

  weatherizationprojectRouter.post('/weatherizationprojects/:id/transitions/close', async (req, res) => {
    // TODO: Implement close transition for weatherizationproject
    // Required fields: none
    // Validate transition from payment_approved to closed
    const { id } = req.params;
    res.json({ id, state: 'closed', ...req.body });
  });