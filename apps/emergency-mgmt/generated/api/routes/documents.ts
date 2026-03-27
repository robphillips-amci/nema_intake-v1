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

  documentRouter.post('/documents/:id/transitions/review', async (req, res) => {
    // TODO: Implement review transition for document
    // Required fields: title, content, document_type
    // Validate transition from draft to review
    const { id } = req.params;
    res.json({ id, state: 'review', ...req.body });
  });

  documentRouter.post('/documents/:id/transitions/publish', async (req, res) => {
    // TODO: Implement publish transition for document
    // Required fields: none
    // Validate transition from review to published
    const { id } = req.params;
    res.json({ id, state: 'published', ...req.body });
  });

  documentRouter.post('/documents/:id/transitions/archive', async (req, res) => {
    // TODO: Implement archive transition for document
    // Required fields: none
    // Validate transition from published to archived
    const { id } = req.params;
    res.json({ id, state: 'archived', ...req.body });
  });

  documentRouter.post('/documents/:id/transitions/archive', async (req, res) => {
    // TODO: Implement archive transition for document
    // Required fields: none
    // Validate transition from draft to archived
    const { id } = req.params;
    res.json({ id, state: 'archived', ...req.body });
  });
  documentRouter.get('/documents/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for document
    const { id } = req.params;
    res.json([]);
  });

  documentRouter.get('/documents/:id/approvals', async (req, res) => {
    // TODO: Implement approval history for document
    const { id } = req.params;
    res.json([]);
  });

  documentRouter.post('/documents/:id/approvals', async (req, res) => {
    // TODO: Implement approval request for document
    const { id } = req.params;
    const { approver, notes } = req.body;
    res.json({ id, status: 'pending' });
  });