import { Router } from 'express';
import { PolicySchema, CreatePolicySchema, UpdatePolicySchema } from '../schemas/Policy.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const policyRouter = Router();

// CREATE
policyRouter.post('/policies', async (req, res, next) => {
  try {
    const validated = CreatePolicySchema.parse(req.body);
    const modified = await hooks.policies.beforeCreate?.(validated) ?? validated;
    const policy = await repositories.policy.create(modified);
    await hooks.policies.afterCreate?.(policy);
    res.status(201).json(policy);
  } catch (error) {
    next(error);
  }
});

// READ ALL
policyRouter.get('/policies', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.policy.findAll({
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
policyRouter.get('/policies/:id', async (req, res, next) => {
  try {
    const policy = await repositories.policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ error: 'Policy not found' });
    }
    res.json(policy);
  } catch (error) {
    next(error);
  }
});

// UPDATE
policyRouter.patch('/policies/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdatePolicySchema.parse(data);
    const modified = await hooks.policies.beforeUpdate?.(req.params.id, validated) ?? validated;
    const policy = await repositories.policy.update(req.params.id, version, modified);
    await hooks.policies.afterUpdate?.(policy);
    res.json(policy);
  } catch (error) {
    next(error);
  }
});

// DELETE
policyRouter.delete('/policies/:id', async (req, res, next) => {
  try {
    await hooks.policies.beforeDelete?.(req.params.id);
    await repositories.policy.delete(req.params.id);
    await hooks.policies.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  policyRouter.post('/policies/:id/transitions/active', async (req, res) => {
    // TODO: Implement active transition for policy
    // Required fields: none
    // Validate transition from draft to active
    const { id } = req.params;
    res.json({ id, state: 'active', ...req.body });
  });

  policyRouter.post('/policies/:id/transitions/superseded', async (req, res) => {
    // TODO: Implement superseded transition for policy
    // Required fields: none
    // Validate transition from active to superseded
    const { id } = req.params;
    res.json({ id, state: 'superseded', ...req.body });
  });
  policyRouter.get('/policies/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for policy
    const { id } = req.params;
    res.json([]);
  });

  policyRouter.get('/policies/:id/approvals', async (req, res) => {
    // TODO: Implement approval history for policy
    const { id } = req.params;
    res.json([]);
  });

  policyRouter.post('/policies/:id/approvals', async (req, res) => {
    // TODO: Implement approval request for policy
    const { id } = req.params;
    const { approver, notes } = req.body;
    res.json({ id, status: 'pending' });
  });