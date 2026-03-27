import { Router } from 'express';
import { DocumentationSchema, CreateDocumentationSchema, UpdateDocumentationSchema } from '../schemas/Documentation.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const documentationRouter = Router();

// CREATE
documentationRouter.post('/documentations', async (req, res, next) => {
  try {
    const validated = CreateDocumentationSchema.parse(req.body);
    const modified = await hooks.documentations.beforeCreate?.(validated) ?? validated;
    const documentation = await repositories.documentation.create(modified);
    await hooks.documentations.afterCreate?.(documentation);
    res.status(201).json(documentation);
  } catch (error) {
    next(error);
  }
});

// READ ALL
documentationRouter.get('/documentations', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.documentation.findAll({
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
documentationRouter.get('/documentations/:id', async (req, res, next) => {
  try {
    const documentation = await repositories.documentation.findById(req.params.id);
    if (!documentation) {
      return res.status(404).json({ error: 'Documentation not found' });
    }
    res.json(documentation);
  } catch (error) {
    next(error);
  }
});

// UPDATE
documentationRouter.patch('/documentations/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateDocumentationSchema.parse(data);
    const modified = await hooks.documentations.beforeUpdate?.(req.params.id, validated) ?? validated;
    const documentation = await repositories.documentation.update(req.params.id, version, modified);
    await hooks.documentations.afterUpdate?.(documentation);
    res.json(documentation);
  } catch (error) {
    next(error);
  }
});

// DELETE
documentationRouter.delete('/documentations/:id', async (req, res, next) => {
  try {
    await hooks.documentations.beforeDelete?.(req.params.id);
    await repositories.documentation.delete(req.params.id);
    await hooks.documentations.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  documentationRouter.get('/documentations/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for documentation
    const { id } = req.params;
    res.json([]);
  });