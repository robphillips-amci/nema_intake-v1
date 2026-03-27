import { Router } from 'express';
import { DocumentVersionSchema, CreateDocumentVersionSchema, UpdateDocumentVersionSchema } from '../schemas/DocumentVersion.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const documentversionRouter = Router();

// CREATE
documentversionRouter.post('/documentversions', async (req, res, next) => {
  try {
    const validated = CreateDocumentVersionSchema.parse(req.body);
    const modified = await hooks.documentversions.beforeCreate?.(validated) ?? validated;
    const documentversion = await repositories.documentversion.create(modified);
    await hooks.documentversions.afterCreate?.(documentversion);
    res.status(201).json(documentversion);
  } catch (error) {
    next(error);
  }
});

// READ ALL
documentversionRouter.get('/documentversions', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.documentversion.findAll({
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
documentversionRouter.get('/documentversions/:id', async (req, res, next) => {
  try {
    const documentversion = await repositories.documentversion.findById(req.params.id);
    if (!documentversion) {
      return res.status(404).json({ error: 'DocumentVersion not found' });
    }
    res.json(documentversion);
  } catch (error) {
    next(error);
  }
});

// UPDATE
documentversionRouter.patch('/documentversions/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateDocumentVersionSchema.parse(data);
    const modified = await hooks.documentversions.beforeUpdate?.(req.params.id, validated) ?? validated;
    const documentversion = await repositories.documentversion.update(req.params.id, version, modified);
    await hooks.documentversions.afterUpdate?.(documentversion);
    res.json(documentversion);
  } catch (error) {
    next(error);
  }
});

// DELETE
documentversionRouter.delete('/documentversions/:id', async (req, res, next) => {
  try {
    await hooks.documentversions.beforeDelete?.(req.params.id);
    await repositories.documentversion.delete(req.params.id);
    await hooks.documentversions.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  documentversionRouter.get('/documentversions/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for documentversion
    const { id } = req.params;
    res.json([]);
  });