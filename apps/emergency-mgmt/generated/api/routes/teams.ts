import { Router } from 'express';
import { TeamSchema, CreateTeamSchema, UpdateTeamSchema } from '../schemas/Team.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const teamRouter = Router();

// CREATE
teamRouter.post('/teams', async (req, res, next) => {
  try {
    const validated = CreateTeamSchema.parse(req.body);
    const modified = await hooks.teams.beforeCreate?.(validated) ?? validated;
    const team = await repositories.team.create(modified);
    await hooks.teams.afterCreate?.(team);
    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
});

// READ ALL
teamRouter.get('/teams', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.team.findAll({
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
teamRouter.get('/teams/:id', async (req, res, next) => {
  try {
    const team = await repositories.team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    next(error);
  }
});

// UPDATE
teamRouter.patch('/teams/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateTeamSchema.parse(data);
    const modified = await hooks.teams.beforeUpdate?.(req.params.id, validated) ?? validated;
    const team = await repositories.team.update(req.params.id, version, modified);
    await hooks.teams.afterUpdate?.(team);
    res.json(team);
  } catch (error) {
    next(error);
  }
});

// DELETE
teamRouter.delete('/teams/:id', async (req, res, next) => {
  try {
    await hooks.teams.beforeDelete?.(req.params.id);
    await repositories.team.delete(req.params.id);
    await hooks.teams.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  teamRouter.post('/teams/:id/transitions/inactive', async (req, res) => {
    // TODO: Implement inactive transition for team
    // Required fields: none
    // Validate transition from active to inactive
    const { id } = req.params;
    res.json({ id, state: 'inactive', ...req.body });
  });

  teamRouter.post('/teams/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for team
    // Required fields: none
    // Validate transition from inactive to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });
  teamRouter.get('/teams/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for team
    const { id } = req.params;
    res.json([]);
  });

  // ASSIGN
  teamRouter.post('/teams/:id/assign', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'user_id is required' });
      }

      // Fetch current entity to get version
      const current = await repositories.team.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'Team not found' });
      }

      const team = await repositories.team.update(id, current.version, {
        assigned_to: user_id,
        assigned_at: new Date()
      });

      res.json(team);
    } catch (error) {
      next(error);
    }
  });

  // UNASSIGN
  teamRouter.post('/teams/:id/unassign', async (req, res, next) => {
    try {
      const { id } = req.params;

      // Fetch current entity to get version
      const current = await repositories.team.findById(id);
      if (!current) {
        return res.status(404).json({ error: 'Team not found' });
      }

      const team = await repositories.team.update(id, current.version, {
        assigned_to: null,
        assigned_at: null
      });

      res.json(team);
    } catch (error) {
      next(error);
    }
  });

  // ASSIGNMENT HISTORY
  teamRouter.get('/teams/:id/assignment-history', async (req, res, next) => {
    try {
      // TODO: Implement assignment history tracking
      // Requires audit trail of assigned_to/assigned_at changes
      const { id } = req.params;
      res.json([]);
    } catch (error) {
      next(error);
    }
  });