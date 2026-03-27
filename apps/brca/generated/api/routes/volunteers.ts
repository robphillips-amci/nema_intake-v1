import { Router } from 'express';
import { VolunteerSchema, CreateVolunteerSchema, UpdateVolunteerSchema } from '../schemas/Volunteer.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const volunteerRouter = Router();

// CREATE
volunteerRouter.post('/volunteers', async (req, res, next) => {
  try {
    const validated = CreateVolunteerSchema.parse(req.body);
    const modified = await hooks.volunteers.beforeCreate?.(validated) ?? validated;
    const volunteer = await repositories.volunteer.create(modified);
    await hooks.volunteers.afterCreate?.(volunteer);
    res.status(201).json(volunteer);
  } catch (error) {
    next(error);
  }
});

// READ ALL
volunteerRouter.get('/volunteers', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.volunteer.findAll({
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
volunteerRouter.get('/volunteers/:id', async (req, res, next) => {
  try {
    const volunteer = await repositories.volunteer.findById(req.params.id);
    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' });
    }
    res.json(volunteer);
  } catch (error) {
    next(error);
  }
});

// UPDATE
volunteerRouter.patch('/volunteers/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateVolunteerSchema.parse(data);
    const modified = await hooks.volunteers.beforeUpdate?.(req.params.id, validated) ?? validated;
    const volunteer = await repositories.volunteer.update(req.params.id, version, modified);
    await hooks.volunteers.afterUpdate?.(volunteer);
    res.json(volunteer);
  } catch (error) {
    next(error);
  }
});

// DELETE
volunteerRouter.delete('/volunteers/:id', async (req, res, next) => {
  try {
    await hooks.volunteers.beforeDelete?.(req.params.id);
    await repositories.volunteer.delete(req.params.id);
    await hooks.volunteers.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  volunteerRouter.post('/volunteers/:id/transitions/background_check_pending', async (req, res) => {
    // TODO: Implement background_check_pending transition for volunteer
    // Required fields: none
    // Validate transition from applied to background_check_pending
    const { id } = req.params;
    res.json({ id, state: 'background_check_pending', ...req.body });
  });

  volunteerRouter.post('/volunteers/:id/transitions/training', async (req, res) => {
    // TODO: Implement training transition for volunteer
    // Required fields: none
    // Validate transition from background_check_pending to training
    const { id } = req.params;
    res.json({ id, state: 'training', ...req.body });
  });

  volunteerRouter.post('/volunteers/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for volunteer
    // Required fields: none
    // Validate transition from training to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  volunteerRouter.post('/volunteers/:id/transitions/inactive_temporary', async (req, res) => {
    // TODO: Implement inactive_temporary transition for volunteer
    // Required fields: none
    // Validate transition from active to inactive_temporary
    const { id } = req.params;
    res.json({ id, state: 'inactive_temporary', ...req.body });
  });

  volunteerRouter.post('/volunteers/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for volunteer
    // Required fields: none
    // Validate transition from inactive_temporary to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  volunteerRouter.post('/volunteers/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for volunteer
    // Required fields: none
    // Validate transition from active to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  volunteerRouter.post('/volunteers/:id/transitions/withdrawn', async (req, res) => {
    // TODO: Implement withdrawn transition for volunteer
    // Required fields: none
    // Validate transition from active to withdrawn
    const { id } = req.params;
    res.json({ id, state: 'withdrawn', ...req.body });
  });