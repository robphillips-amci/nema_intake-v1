import { Router } from 'express';
import { IncidentUpdateSchema, CreateIncidentUpdateSchema, UpdateIncidentUpdateSchema } from '../schemas/IncidentUpdate.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const incidentupdateRouter = Router();

// CREATE
incidentupdateRouter.post('/incidentupdates', async (req, res, next) => {
  try {
    const validated = CreateIncidentUpdateSchema.parse(req.body);
    const modified = await hooks.incidentupdates.beforeCreate?.(validated) ?? validated;
    const incidentupdate = await repositories.incidentupdate.create(modified);
    await hooks.incidentupdates.afterCreate?.(incidentupdate);
    res.status(201).json(incidentupdate);
  } catch (error) {
    next(error);
  }
});

// READ ALL
incidentupdateRouter.get('/incidentupdates', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.incidentupdate.findAll({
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
incidentupdateRouter.get('/incidentupdates/:id', async (req, res, next) => {
  try {
    const incidentupdate = await repositories.incidentupdate.findById(req.params.id);
    if (!incidentupdate) {
      return res.status(404).json({ error: 'IncidentUpdate not found' });
    }
    res.json(incidentupdate);
  } catch (error) {
    next(error);
  }
});

// UPDATE
incidentupdateRouter.patch('/incidentupdates/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateIncidentUpdateSchema.parse(data);
    const modified = await hooks.incidentupdates.beforeUpdate?.(req.params.id, validated) ?? validated;
    const incidentupdate = await repositories.incidentupdate.update(req.params.id, version, modified);
    await hooks.incidentupdates.afterUpdate?.(incidentupdate);
    res.json(incidentupdate);
  } catch (error) {
    next(error);
  }
});

// DELETE
incidentupdateRouter.delete('/incidentupdates/:id', async (req, res, next) => {
  try {
    await hooks.incidentupdates.beforeDelete?.(req.params.id);
    await repositories.incidentupdate.delete(req.params.id);
    await hooks.incidentupdates.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  incidentupdateRouter.get('/incidentupdates/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for incidentupdate
    const { id } = req.params;
    res.json([]);
  });