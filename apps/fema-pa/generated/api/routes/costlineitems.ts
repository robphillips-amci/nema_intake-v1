import { Router } from 'express';
import { CostLineItemSchema, CreateCostLineItemSchema, UpdateCostLineItemSchema } from '../schemas/CostLineItem.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const costlineitemRouter = Router();

// CREATE
costlineitemRouter.post('/costlineitems', async (req, res, next) => {
  try {
    const validated = CreateCostLineItemSchema.parse(req.body);
    const modified = await hooks.costlineitems.beforeCreate?.(validated) ?? validated;
    const costlineitem = await repositories.costlineitem.create(modified);
    await hooks.costlineitems.afterCreate?.(costlineitem);
    res.status(201).json(costlineitem);
  } catch (error) {
    next(error);
  }
});

// READ ALL
costlineitemRouter.get('/costlineitems', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.costlineitem.findAll({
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
costlineitemRouter.get('/costlineitems/:id', async (req, res, next) => {
  try {
    const costlineitem = await repositories.costlineitem.findById(req.params.id);
    if (!costlineitem) {
      return res.status(404).json({ error: 'CostLineItem not found' });
    }
    res.json(costlineitem);
  } catch (error) {
    next(error);
  }
});

// UPDATE
costlineitemRouter.patch('/costlineitems/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateCostLineItemSchema.parse(data);
    const modified = await hooks.costlineitems.beforeUpdate?.(req.params.id, validated) ?? validated;
    const costlineitem = await repositories.costlineitem.update(req.params.id, version, modified);
    await hooks.costlineitems.afterUpdate?.(costlineitem);
    res.json(costlineitem);
  } catch (error) {
    next(error);
  }
});

// DELETE
costlineitemRouter.delete('/costlineitems/:id', async (req, res, next) => {
  try {
    await hooks.costlineitems.beforeDelete?.(req.params.id);
    await repositories.costlineitem.delete(req.params.id);
    await hooks.costlineitems.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  costlineitemRouter.get('/costlineitems/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for costlineitem
    const { id } = req.params;
    res.json([]);
  });