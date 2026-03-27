import { Router } from 'express';
import { EquipmentSchema, CreateEquipmentSchema, UpdateEquipmentSchema } from '../schemas/Equipment.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const equipmentRouter = Router();

// CREATE
equipmentRouter.post('/equipment', async (req, res, next) => {
  try {
    const validated = CreateEquipmentSchema.parse(req.body);
    const modified = await hooks.equipment.beforeCreate?.(validated) ?? validated;
    const equipment = await repositories.equipment.create(modified);
    await hooks.equipment.afterCreate?.(equipment);
    res.status(201).json(equipment);
  } catch (error) {
    next(error);
  }
});

// READ ALL
equipmentRouter.get('/equipment', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.equipment.findAll({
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
equipmentRouter.get('/equipment/:id', async (req, res, next) => {
  try {
    const equipment = await repositories.equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }
    res.json(equipment);
  } catch (error) {
    next(error);
  }
});

// UPDATE
equipmentRouter.patch('/equipment/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateEquipmentSchema.parse(data);
    const modified = await hooks.equipment.beforeUpdate?.(req.params.id, validated) ?? validated;
    const equipment = await repositories.equipment.update(req.params.id, version, modified);
    await hooks.equipment.afterUpdate?.(equipment);
    res.json(equipment);
  } catch (error) {
    next(error);
  }
});

// DELETE
equipmentRouter.delete('/equipment/:id', async (req, res, next) => {
  try {
    await hooks.equipment.beforeDelete?.(req.params.id);
    await repositories.equipment.delete(req.params.id);
    await hooks.equipment.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  equipmentRouter.post('/equipment/:id/transitions/deployed', async (req, res) => {
    // TODO: Implement deployed transition for equipment
    // Required fields: none
    // Validate transition from available to deployed
    const { id } = req.params;
    res.json({ id, state: 'deployed', ...req.body });
  });

  equipmentRouter.post('/equipment/:id/transitions/available', async (req, res) => {
    // TODO: Implement available transition for equipment
    // Required fields: none
    // Validate transition from deployed to available
    const { id } = req.params;
    res.json({ id, state: 'available', ...req.body });
  });

  equipmentRouter.post('/equipment/:id/transitions/maintenance', async (req, res) => {
    // TODO: Implement maintenance transition for equipment
    // Required fields: none
    // Validate transition from available to maintenance
    const { id } = req.params;
    res.json({ id, state: 'maintenance', ...req.body });
  });

  equipmentRouter.post('/equipment/:id/transitions/available', async (req, res) => {
    // TODO: Implement available transition for equipment
    // Required fields: none
    // Validate transition from maintenance to available
    const { id } = req.params;
    res.json({ id, state: 'available', ...req.body });
  });

  equipmentRouter.post('/equipment/:id/transitions/retired', async (req, res) => {
    // TODO: Implement retired transition for equipment
    // Required fields: none
    // Validate transition from available to retired
    const { id } = req.params;
    res.json({ id, state: 'retired', ...req.body });
  });

  equipmentRouter.post('/equipment/:id/transitions/retired', async (req, res) => {
    // TODO: Implement retired transition for equipment
    // Required fields: none
    // Validate transition from maintenance to retired
    const { id } = req.params;
    res.json({ id, state: 'retired', ...req.body });
  });
  equipmentRouter.get('/equipment/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for equipment
    const { id } = req.params;
    res.json([]);
  });