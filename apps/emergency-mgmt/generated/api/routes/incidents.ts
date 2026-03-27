import { Router } from 'express';
import { IncidentSchema, CreateIncidentSchema, UpdateIncidentSchema } from '../schemas/Incident.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const incidentRouter = Router();

// CREATE
incidentRouter.post('/incidents', async (req, res, next) => {
  try {
    const validated = CreateIncidentSchema.parse(req.body);
    const modified = await hooks.incidents.beforeCreate?.(validated) ?? validated;
    const incident = await repositories.incident.create(modified);
    await hooks.incidents.afterCreate?.(incident);
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
});

// READ ALL
incidentRouter.get('/incidents', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.incident.findAll({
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
incidentRouter.get('/incidents/:id', async (req, res, next) => {
  try {
    const incident = await repositories.incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json(incident);
  } catch (error) {
    next(error);
  }
});

// UPDATE
incidentRouter.patch('/incidents/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateIncidentSchema.parse(data);
    const modified = await hooks.incidents.beforeUpdate?.(req.params.id, validated) ?? validated;
    const incident = await repositories.incident.update(req.params.id, version, modified);
    await hooks.incidents.afterUpdate?.(incident);
    res.json(incident);
  } catch (error) {
    next(error);
  }
});

// DELETE
incidentRouter.delete('/incidents/:id', async (req, res, next) => {
  try {
    await hooks.incidents.beforeDelete?.(req.params.id);
    await repositories.incident.delete(req.params.id);
    await hooks.incidents.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  incidentRouter.post('/incidents/:id/transitions/assign', async (req, res) => {
    // TODO: Implement assign transition for incident
    // Required fields: assigned_to
    // Validate transition from new to assigned
    const { id } = req.params;
    res.json({ id, state: 'assigned', ...req.body });
  });

  incidentRouter.post('/incidents/:id/transitions/start', async (req, res) => {
    // TODO: Implement start transition for incident
    // Required fields: none
    // Validate transition from assigned to in_progress
    const { id } = req.params;
    res.json({ id, state: 'in_progress', ...req.body });
  });

  incidentRouter.post('/incidents/:id/transitions/resolve', async (req, res) => {
    // TODO: Implement resolve transition for incident
    // Required fields: none
    // Validate transition from in_progress to resolved
    const { id } = req.params;
    res.json({ id, state: 'resolved', ...req.body });
  });

  incidentRouter.post('/incidents/:id/transitions/close', async (req, res) => {
    // TODO: Implement close transition for incident
    // Required fields: none
    // Validate transition from resolved to closed
    const { id } = req.params;
    res.json({ id, state: 'closed', ...req.body });
  });
  incidentRouter.get('/incidents/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for incident
    const { id } = req.params;
    res.json([]);
  });

  // ASSIGN
  incidentRouter.post('/incidents/:id/assign', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'user_id is required' });
      }

      // Fetch current entity to get version
      const current = await repositories.incident.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'Incident not found' });
      }

      const incident = await repositories.incident.update(id, current.version, {
        assigned_to: user_id,
        assigned_at: new Date()
      });

      res.json(incident);
    } catch (error) {
      next(error);
    }
  });

  // UNASSIGN
  incidentRouter.post('/incidents/:id/unassign', async (req, res, next) => {
    try {
      const { id } = req.params;

      // Fetch current entity to get version
      const current = await repositories.incident.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'Incident not found' });
      }

      const incident = await repositories.incident.update(id, current.version, {
        assigned_to: null,
        assigned_at: null
      });

      res.json(incident);
    } catch (error) {
      next(error);
    }
  });

  // ASSIGNMENT HISTORY
  incidentRouter.get('/incidents/:id/assignment-history', async (req, res, next) => {
    try {
      // TODO: Implement assignment history tracking
      // Requires audit trail of assigned_to/assigned_at changes
      const { id } = req.params;
      res.json([]);
    } catch (error) {
      next(error);
    }
  });

  incidentRouter.get('/incidents/:id/escalations', async (req, res) => {
    // TODO: Implement escalation status for incident
    const { id } = req.params;
    res.json({ escalation_status: 'none' });
  });

  incidentRouter.post('/incidents/:id/escalate', async (req, res) => {
    // TODO: Implement manual escalation for incident
    const { id } = req.params;
    const { escalated_to, reason } = req.body;
    res.json({ id, escalated_to, escalated_at: new Date().toISOString() });
  });

  incidentRouter.get('/incidents/:id/sla-status', async (req, res) => {
    // TODO: Implement SLA status for incident
    const { id } = req.params;
    res.json({ sla_breached: false, time_remaining_ms: 3600000 });
  });