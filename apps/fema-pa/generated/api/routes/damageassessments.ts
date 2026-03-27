import { Router } from 'express';
import { DamageAssessmentSchema, CreateDamageAssessmentSchema, UpdateDamageAssessmentSchema } from '../schemas/DamageAssessment.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const damageassessmentRouter = Router();

// CREATE
damageassessmentRouter.post('/damageassessments', async (req, res, next) => {
  try {
    const validated = CreateDamageAssessmentSchema.parse(req.body);
    const modified = await hooks.damageassessments.beforeCreate?.(validated) ?? validated;
    const damageassessment = await repositories.damageassessment.create(modified);
    await hooks.damageassessments.afterCreate?.(damageassessment);
    res.status(201).json(damageassessment);
  } catch (error) {
    next(error);
  }
});

// READ ALL
damageassessmentRouter.get('/damageassessments', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.damageassessment.findAll({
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
damageassessmentRouter.get('/damageassessments/:id', async (req, res, next) => {
  try {
    const damageassessment = await repositories.damageassessment.findById(req.params.id);
    if (!damageassessment) {
      return res.status(404).json({ error: 'DamageAssessment not found' });
    }
    res.json(damageassessment);
  } catch (error) {
    next(error);
  }
});

// UPDATE
damageassessmentRouter.patch('/damageassessments/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateDamageAssessmentSchema.parse(data);
    const modified = await hooks.damageassessments.beforeUpdate?.(req.params.id, validated) ?? validated;
    const damageassessment = await repositories.damageassessment.update(req.params.id, version, modified);
    await hooks.damageassessments.afterUpdate?.(damageassessment);
    res.json(damageassessment);
  } catch (error) {
    next(error);
  }
});

// DELETE
damageassessmentRouter.delete('/damageassessments/:id', async (req, res, next) => {
  try {
    await hooks.damageassessments.beforeDelete?.(req.params.id);
    await repositories.damageassessment.delete(req.params.id);
    await hooks.damageassessments.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  damageassessmentRouter.post('/damageassessments/:id/transitions/start', async (req, res) => {
    // TODO: Implement start transition for damageassessment
    // Required fields: none
    // Validate transition from scheduled to in_progress
    const { id } = req.params;
    res.json({ id, state: 'in_progress', ...req.body });
  });

  damageassessmentRouter.post('/damageassessments/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for damageassessment
    // Required fields: none
    // Validate transition from in_progress to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  damageassessmentRouter.post('/damageassessments/:id/transitions/converted_to_pw', async (req, res) => {
    // TODO: Implement converted_to_pw transition for damageassessment
    // Required fields: none
    // Validate transition from completed to converted_to_pw
    const { id } = req.params;
    res.json({ id, state: 'converted_to_pw', ...req.body });
  });
  damageassessmentRouter.get('/damageassessments/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for damageassessment
    const { id } = req.params;
    res.json([]);
  });

  // ASSIGN
  damageassessmentRouter.post('/damageassessments/:id/assign', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'user_id is required' });
      }

      // Fetch current entity to get version
      const current = await repositories.damageassessment.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'DamageAssessment not found' });
      }

      const damageassessment = await repositories.damageassessment.update(id, current.version, {
        assigned_to: user_id,
        assigned_at: new Date()
      });

      res.json(damageassessment);
    } catch (error) {
      next(error);
    }
  });

  // UNASSIGN
  damageassessmentRouter.post('/damageassessments/:id/unassign', async (req, res, next) => {
    try {
      const { id } = req.params;

      // Fetch current entity to get version
      const current = await repositories.damageassessment.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'DamageAssessment not found' });
      }

      const damageassessment = await repositories.damageassessment.update(id, current.version, {
        assigned_to: null,
        assigned_at: null
      });

      res.json(damageassessment);
    } catch (error) {
      next(error);
    }
  });

  // ASSIGNMENT HISTORY
  damageassessmentRouter.get('/damageassessments/:id/assignment-history', async (req, res, next) => {
    try {
      // TODO: Implement assignment history tracking
      // Requires audit trail of assigned_to/assigned_at changes
      const { id } = req.params;
      res.json([]);
    } catch (error) {
      next(error);
    }
  });