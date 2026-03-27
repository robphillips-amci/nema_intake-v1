import { Router } from 'express';
import { ProgramSchema, CreateProgramSchema, UpdateProgramSchema } from '../schemas/Program.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const programRouter = Router();

// CREATE
programRouter.post('/programs', async (req, res, next) => {
  try {
    const validated = CreateProgramSchema.parse(req.body);
    const modified = await hooks.programs.beforeCreate?.(validated) ?? validated;
    const program = await repositories.program.create(modified);
    await hooks.programs.afterCreate?.(program);
    res.status(201).json(program);
  } catch (error) {
    next(error);
  }
});

// READ ALL
programRouter.get('/programs', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.program.findAll({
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
programRouter.get('/programs/:id', async (req, res, next) => {
  try {
    const program = await repositories.program.findById(req.params.id);
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    res.json(program);
  } catch (error) {
    next(error);
  }
});

// UPDATE
programRouter.patch('/programs/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateProgramSchema.parse(data);
    const modified = await hooks.programs.beforeUpdate?.(req.params.id, validated) ?? validated;
    const program = await repositories.program.update(req.params.id, version, modified);
    await hooks.programs.afterUpdate?.(program);
    res.json(program);
  } catch (error) {
    next(error);
  }
});

// DELETE
programRouter.delete('/programs/:id', async (req, res, next) => {
  try {
    await hooks.programs.beforeDelete?.(req.params.id);
    await repositories.program.delete(req.params.id);
    await hooks.programs.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  programRouter.post('/programs/:id/transitions/suspended', async (req, res) => {
    // TODO: Implement suspended transition for program
    // Required fields: none
    // Validate transition from active to suspended
    const { id } = req.params;
    res.json({ id, state: 'suspended', ...req.body });
  });

  programRouter.post('/programs/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for program
    // Required fields: none
    // Validate transition from suspended to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  programRouter.post('/programs/:id/transitions/discontinued', async (req, res) => {
    // TODO: Implement discontinued transition for program
    // Required fields: none
    // Validate transition from active to discontinued
    const { id } = req.params;
    res.json({ id, state: 'discontinued', ...req.body });
  });