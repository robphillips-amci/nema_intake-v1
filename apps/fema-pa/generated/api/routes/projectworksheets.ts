import { Router } from 'express';
import { ProjectWorksheetSchema, CreateProjectWorksheetSchema, UpdateProjectWorksheetSchema } from '../schemas/ProjectWorksheet.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const projectworksheetRouter = Router();

// CREATE
projectworksheetRouter.post('/projectworksheets', async (req, res, next) => {
  try {
    const validated = CreateProjectWorksheetSchema.parse(req.body);
    const modified = await hooks.projectworksheets.beforeCreate?.(validated) ?? validated;
    const projectworksheet = await repositories.projectworksheet.create(modified);
    await hooks.projectworksheets.afterCreate?.(projectworksheet);
    res.status(201).json(projectworksheet);
  } catch (error) {
    next(error);
  }
});

// READ ALL
projectworksheetRouter.get('/projectworksheets', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.projectworksheet.findAll({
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
projectworksheetRouter.get('/projectworksheets/:id', async (req, res, next) => {
  try {
    const projectworksheet = await repositories.projectworksheet.findById(req.params.id);
    if (!projectworksheet) {
      return res.status(404).json({ error: 'ProjectWorksheet not found' });
    }
    res.json(projectworksheet);
  } catch (error) {
    next(error);
  }
});

// UPDATE
projectworksheetRouter.patch('/projectworksheets/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateProjectWorksheetSchema.parse(data);
    const modified = await hooks.projectworksheets.beforeUpdate?.(req.params.id, validated) ?? validated;
    const projectworksheet = await repositories.projectworksheet.update(req.params.id, version, modified);
    await hooks.projectworksheets.afterUpdate?.(projectworksheet);
    res.json(projectworksheet);
  } catch (error) {
    next(error);
  }
});

// DELETE
projectworksheetRouter.delete('/projectworksheets/:id', async (req, res, next) => {
  try {
    await hooks.projectworksheets.beforeDelete?.(req.params.id);
    await repositories.projectworksheet.delete(req.params.id);
    await hooks.projectworksheets.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  projectworksheetRouter.post('/projectworksheets/:id/transitions/ready_for_review', async (req, res) => {
    // TODO: Implement ready_for_review transition for projectworksheet
    // Required fields: none
    // Validate transition from draft to ready_for_review
    const { id } = req.params;
    res.json({ id, state: 'ready_for_review', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/draft', async (req, res) => {
    // TODO: Implement draft transition for projectworksheet
    // Required fields: none
    // Validate transition from ready_for_review to draft
    const { id } = req.params;
    res.json({ id, state: 'draft', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/submitted_to_fema', async (req, res) => {
    // TODO: Implement submitted_to_fema transition for projectworksheet
    // Required fields: none
    // Validate transition from ready_for_review to submitted_to_fema
    const { id } = req.params;
    res.json({ id, state: 'submitted_to_fema', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/under_fema_review', async (req, res) => {
    // TODO: Implement under_fema_review transition for projectworksheet
    // Required fields: none
    // Validate transition from submitted_to_fema to under_fema_review
    const { id } = req.params;
    res.json({ id, state: 'under_fema_review', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/ready_for_review', async (req, res) => {
    // TODO: Implement ready_for_review transition for projectworksheet
    // Required fields: none
    // Validate transition from under_fema_review to ready_for_review
    const { id } = req.params;
    res.json({ id, state: 'ready_for_review', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/obligated', async (req, res) => {
    // TODO: Implement obligated transition for projectworksheet
    // Required fields: none
    // Validate transition from under_fema_review to obligated
    const { id } = req.params;
    res.json({ id, state: 'obligated', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/start', async (req, res) => {
    // TODO: Implement start transition for projectworksheet
    // Required fields: none
    // Validate transition from obligated to in_progress
    const { id } = req.params;
    res.json({ id, state: 'in_progress', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for projectworksheet
    // Required fields: none
    // Validate transition from in_progress to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  projectworksheetRouter.post('/projectworksheets/:id/transitions/close', async (req, res) => {
    // TODO: Implement close transition for projectworksheet
    // Required fields: none
    // Validate transition from completed to closed
    const { id } = req.params;
    res.json({ id, state: 'closed', ...req.body });
  });
  projectworksheetRouter.get('/projectworksheets/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for projectworksheet
    const { id } = req.params;
    res.json([]);
  });

  // ASSIGN
  projectworksheetRouter.post('/projectworksheets/:id/assign', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'user_id is required' });
      }

      // Fetch current entity to get version
      const current = await repositories.projectworksheet.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'ProjectWorksheet not found' });
      }

      const projectworksheet = await repositories.projectworksheet.update(id, current.version, {
        assigned_to: user_id,
        assigned_at: new Date()
      });

      res.json(projectworksheet);
    } catch (error) {
      next(error);
    }
  });

  // UNASSIGN
  projectworksheetRouter.post('/projectworksheets/:id/unassign', async (req, res, next) => {
    try {
      const { id } = req.params;

      // Fetch current entity to get version
      const current = await repositories.projectworksheet.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'ProjectWorksheet not found' });
      }

      const projectworksheet = await repositories.projectworksheet.update(id, current.version, {
        assigned_to: null,
        assigned_at: null
      });

      res.json(projectworksheet);
    } catch (error) {
      next(error);
    }
  });

  // ASSIGNMENT HISTORY
  projectworksheetRouter.get('/projectworksheets/:id/assignment-history', async (req, res, next) => {
    try {
      // TODO: Implement assignment history tracking
      // Requires audit trail of assigned_to/assigned_at changes
      const { id } = req.params;
      res.json([]);
    } catch (error) {
      next(error);
    }
  });

  projectworksheetRouter.get('/projectworksheets/:id/approvals', async (req, res) => {
    // TODO: Implement approval history for projectworksheet
    const { id } = req.params;
    res.json([]);
  });

  projectworksheetRouter.post('/projectworksheets/:id/approvals', async (req, res) => {
    // TODO: Implement approval request for projectworksheet
    const { id } = req.params;
    const { approver, notes } = req.body;
    res.json({ id, status: 'pending' });
  });

  projectworksheetRouter.get('/projectworksheets/:id/sla-status', async (req, res) => {
    // TODO: Implement SLA status for projectworksheet
    const { id } = req.params;
    res.json({ sla_breached: false, time_remaining_ms: 3600000 });
  });