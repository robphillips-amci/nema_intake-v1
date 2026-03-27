import { Router } from 'express';
import { ResourceSchema, CreateResourceSchema, UpdateResourceSchema } from '../schemas/Resource.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const resourceRouter = Router();

// CREATE
resourceRouter.post('/resources', async (req, res, next) => {
  try {
    const validated = CreateResourceSchema.parse(req.body);
    const modified = await hooks.resources.beforeCreate?.(validated) ?? validated;
    const resource = await repositories.resource.create(modified);
    await hooks.resources.afterCreate?.(resource);
    res.status(201).json(resource);
  } catch (error) {
    next(error);
  }
});

// READ ALL
resourceRouter.get('/resources', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.resource.findAll({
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
resourceRouter.get('/resources/:id', async (req, res, next) => {
  try {
    const resource = await repositories.resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json(resource);
  } catch (error) {
    next(error);
  }
});

// UPDATE
resourceRouter.patch('/resources/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateResourceSchema.parse(data);
    const modified = await hooks.resources.beforeUpdate?.(req.params.id, validated) ?? validated;
    const resource = await repositories.resource.update(req.params.id, version, modified);
    await hooks.resources.afterUpdate?.(resource);
    res.json(resource);
  } catch (error) {
    next(error);
  }
});

// DELETE
resourceRouter.delete('/resources/:id', async (req, res, next) => {
  try {
    await hooks.resources.beforeDelete?.(req.params.id);
    await repositories.resource.delete(req.params.id);
    await hooks.resources.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  resourceRouter.post('/resources/:id/transitions/assign', async (req, res) => {
    // TODO: Implement assign transition for resource
    // Required fields: none
    // Validate transition from available to assigned
    const { id } = req.params;
    res.json({ id, state: 'assigned', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/in_use', async (req, res) => {
    // TODO: Implement in_use transition for resource
    // Required fields: none
    // Validate transition from assigned to in_use
    const { id } = req.params;
    res.json({ id, state: 'in_use', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/assign', async (req, res) => {
    // TODO: Implement assign transition for resource
    // Required fields: none
    // Validate transition from in_use to assigned
    const { id } = req.params;
    res.json({ id, state: 'assigned', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/maintenance', async (req, res) => {
    // TODO: Implement maintenance transition for resource
    // Required fields: none
    // Validate transition from in_use to maintenance
    const { id } = req.params;
    res.json({ id, state: 'maintenance', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/maintenance', async (req, res) => {
    // TODO: Implement maintenance transition for resource
    // Required fields: none
    // Validate transition from assigned to maintenance
    const { id } = req.params;
    res.json({ id, state: 'maintenance', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/available', async (req, res) => {
    // TODO: Implement available transition for resource
    // Required fields: none
    // Validate transition from maintenance to available
    const { id } = req.params;
    res.json({ id, state: 'available', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/retired', async (req, res) => {
    // TODO: Implement retired transition for resource
    // Required fields: none
    // Validate transition from available to retired
    const { id } = req.params;
    res.json({ id, state: 'retired', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/retired', async (req, res) => {
    // TODO: Implement retired transition for resource
    // Required fields: none
    // Validate transition from assigned to retired
    const { id } = req.params;
    res.json({ id, state: 'retired', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/retired', async (req, res) => {
    // TODO: Implement retired transition for resource
    // Required fields: none
    // Validate transition from in_use to retired
    const { id } = req.params;
    res.json({ id, state: 'retired', ...req.body });
  });

  resourceRouter.post('/resources/:id/transitions/retired', async (req, res) => {
    // TODO: Implement retired transition for resource
    // Required fields: none
    // Validate transition from maintenance to retired
    const { id } = req.params;
    res.json({ id, state: 'retired', ...req.body });
  });
  resourceRouter.get('/resources/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for resource
    const { id } = req.params;
    res.json([]);
  });

  // ASSIGN
  resourceRouter.post('/resources/:id/assign', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'user_id is required' });
      }

      // Fetch current entity to get version
      const current = await repositories.resource.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      const resource = await repositories.resource.update(id, current.version, {
        assigned_to: user_id,
        assigned_at: new Date()
      });

      res.json(resource);
    } catch (error) {
      next(error);
    }
  });

  // UNASSIGN
  resourceRouter.post('/resources/:id/unassign', async (req, res, next) => {
    try {
      const { id } = req.params;

      // Fetch current entity to get version
      const current = await repositories.resource.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      const resource = await repositories.resource.update(id, current.version, {
        assigned_to: null,
        assigned_at: null
      });

      res.json(resource);
    } catch (error) {
      next(error);
    }
  });

  // ASSIGNMENT HISTORY
  resourceRouter.get('/resources/:id/assignment-history', async (req, res, next) => {
    try {
      // TODO: Implement assignment history tracking
      // Requires audit trail of assigned_to/assigned_at changes
      const { id } = req.params;
      res.json([]);
    } catch (error) {
      next(error);
    }
  });