import { Router } from 'express';
import { DocumentSchema, CreateDocumentSchema, UpdateDocumentSchema } from '../schemas/Document.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const documentRouter = Router();

// CREATE
documentRouter.post('/documents', async (req, res, next) => {
  try {
    const validated = CreateDocumentSchema.parse(req.body);
    const modified = await hooks.documents.beforeCreate?.(validated) ?? validated;
    const document = await repositories.document.create(modified);
    await hooks.documents.afterCreate?.(document);
    res.status(201).json(document);
  } catch (error) {
    next(error);
  }
});

// READ ALL
documentRouter.get('/documents', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.document.findAll({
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
documentRouter.get('/documents/:id', async (req, res, next) => {
  try {
    const document = await repositories.document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }
    res.json(document);
  } catch (error) {
    next(error);
  }
});

// UPDATE
documentRouter.patch('/documents/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateDocumentSchema.parse(data);
    const modified = await hooks.documents.beforeUpdate?.(req.params.id, validated) ?? validated;
    const document = await repositories.document.update(req.params.id, version, modified);
    await hooks.documents.afterUpdate?.(document);
    res.json(document);
  } catch (error) {
    next(error);
  }
});

// DELETE
documentRouter.delete('/documents/:id', async (req, res, next) => {
  try {
    await hooks.documents.beforeDelete?.(req.params.id);
    await repositories.document.delete(req.params.id);
    await hooks.documents.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
