import { Router } from 'express';
import { TaskSchema, CreateTaskSchema, UpdateTaskSchema } from '../schemas/Task.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const taskRouter = Router();

// CREATE
taskRouter.post('/tasks', async (req, res, next) => {
  try {
    const validated = CreateTaskSchema.parse(req.body);
    const modified = await hooks.tasks.beforeCreate?.(validated) ?? validated;
    const task = await repositories.task.create(modified);
    await hooks.tasks.afterCreate?.(task);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

// READ ALL
taskRouter.get('/tasks', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.task.findAll({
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
taskRouter.get('/tasks/:id', async (req, res, next) => {
  try {
    const task = await repositories.task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    next(error);
  }
});

// UPDATE
taskRouter.patch('/tasks/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateTaskSchema.parse(data);
    const modified = await hooks.tasks.beforeUpdate?.(req.params.id, validated) ?? validated;
    const task = await repositories.task.update(req.params.id, version, modified);
    await hooks.tasks.afterUpdate?.(task);
    res.json(task);
  } catch (error) {
    next(error);
  }
});

// DELETE
taskRouter.delete('/tasks/:id', async (req, res, next) => {
  try {
    await hooks.tasks.beforeDelete?.(req.params.id);
    await repositories.task.delete(req.params.id);
    await hooks.tasks.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  taskRouter.post('/tasks/:id/transitions/start', async (req, res) => {
    // TODO: Implement start transition for task
    // Required fields: none
    // Validate transition from pending to in_progress
    const { id } = req.params;
    res.json({ id, state: 'in_progress', ...req.body });
  });

  taskRouter.post('/tasks/:id/transitions/waiting', async (req, res) => {
    // TODO: Implement waiting transition for task
    // Required fields: none
    // Validate transition from in_progress to waiting
    const { id } = req.params;
    res.json({ id, state: 'waiting', ...req.body });
  });

  taskRouter.post('/tasks/:id/transitions/start', async (req, res) => {
    // TODO: Implement start transition for task
    // Required fields: none
    // Validate transition from waiting to in_progress
    const { id } = req.params;
    res.json({ id, state: 'in_progress', ...req.body });
  });

  taskRouter.post('/tasks/:id/transitions/completed', async (req, res) => {
    // TODO: Implement completed transition for task
    // Required fields: none
    // Validate transition from in_progress to completed
    const { id } = req.params;
    res.json({ id, state: 'completed', ...req.body });
  });

  taskRouter.post('/tasks/:id/transitions/cancelled', async (req, res) => {
    // TODO: Implement cancelled transition for task
    // Required fields: none
    // Validate transition from pending to cancelled
    const { id } = req.params;
    res.json({ id, state: 'cancelled', ...req.body });
  });