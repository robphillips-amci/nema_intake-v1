import { Router } from 'express';
import { MutualAidAgreementSchema, CreateMutualAidAgreementSchema, UpdateMutualAidAgreementSchema } from '../schemas/MutualAidAgreement.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const mutualaidagreementRouter = Router();

// CREATE
mutualaidagreementRouter.post('/mutualaidagreements', async (req, res, next) => {
  try {
    const validated = CreateMutualAidAgreementSchema.parse(req.body);
    const modified = await hooks.mutualaidagreements.beforeCreate?.(validated) ?? validated;
    const mutualaidagreement = await repositories.mutualaidagreement.create(modified);
    await hooks.mutualaidagreements.afterCreate?.(mutualaidagreement);
    res.status(201).json(mutualaidagreement);
  } catch (error) {
    next(error);
  }
});

// READ ALL
mutualaidagreementRouter.get('/mutualaidagreements', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.mutualaidagreement.findAll({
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
mutualaidagreementRouter.get('/mutualaidagreements/:id', async (req, res, next) => {
  try {
    const mutualaidagreement = await repositories.mutualaidagreement.findById(req.params.id);
    if (!mutualaidagreement) {
      return res.status(404).json({ error: 'MutualAidAgreement not found' });
    }
    res.json(mutualaidagreement);
  } catch (error) {
    next(error);
  }
});

// UPDATE
mutualaidagreementRouter.patch('/mutualaidagreements/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateMutualAidAgreementSchema.parse(data);
    const modified = await hooks.mutualaidagreements.beforeUpdate?.(req.params.id, validated) ?? validated;
    const mutualaidagreement = await repositories.mutualaidagreement.update(req.params.id, version, modified);
    await hooks.mutualaidagreements.afterUpdate?.(mutualaidagreement);
    res.json(mutualaidagreement);
  } catch (error) {
    next(error);
  }
});

// DELETE
mutualaidagreementRouter.delete('/mutualaidagreements/:id', async (req, res, next) => {
  try {
    await hooks.mutualaidagreements.beforeDelete?.(req.params.id);
    await repositories.mutualaidagreement.delete(req.params.id);
    await hooks.mutualaidagreements.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  mutualaidagreementRouter.post('/mutualaidagreements/:id/transitions/executed', async (req, res) => {
    // TODO: Implement executed transition for mutualaidagreement
    // Required fields: none
    // Validate transition from draft to executed
    const { id } = req.params;
    res.json({ id, state: 'executed', ...req.body });
  });

  mutualaidagreementRouter.post('/mutualaidagreements/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for mutualaidagreement
    // Required fields: none
    // Validate transition from executed to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  mutualaidagreementRouter.post('/mutualaidagreements/:id/transitions/expired', async (req, res) => {
    // TODO: Implement expired transition for mutualaidagreement
    // Required fields: none
    // Validate transition from active to expired
    const { id } = req.params;
    res.json({ id, state: 'expired', ...req.body });
  });

  mutualaidagreementRouter.post('/mutualaidagreements/:id/transitions/terminated', async (req, res) => {
    // TODO: Implement terminated transition for mutualaidagreement
    // Required fields: none
    // Validate transition from active to terminated
    const { id } = req.params;
    res.json({ id, state: 'terminated', ...req.body });
  });

  mutualaidagreementRouter.post('/mutualaidagreements/:id/transitions/terminated', async (req, res) => {
    // TODO: Implement terminated transition for mutualaidagreement
    // Required fields: none
    // Validate transition from executed to terminated
    const { id } = req.params;
    res.json({ id, state: 'terminated', ...req.body });
  });
  mutualaidagreementRouter.get('/mutualaidagreements/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for mutualaidagreement
    const { id } = req.params;
    res.json([]);
  });