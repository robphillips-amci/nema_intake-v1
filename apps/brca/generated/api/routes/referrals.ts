import { Router } from 'express';
import { ReferralSchema, CreateReferralSchema, UpdateReferralSchema } from '../schemas/Referral.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const referralRouter = Router();

// CREATE
referralRouter.post('/referrals', async (req, res, next) => {
  try {
    const validated = CreateReferralSchema.parse(req.body);
    const modified = await hooks.referrals.beforeCreate?.(validated) ?? validated;
    const referral = await repositories.referral.create(modified);
    await hooks.referrals.afterCreate?.(referral);
    res.status(201).json(referral);
  } catch (error) {
    next(error);
  }
});

// READ ALL
referralRouter.get('/referrals', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.referral.findAll({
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
referralRouter.get('/referrals/:id', async (req, res, next) => {
  try {
    const referral = await repositories.referral.findById(req.params.id);
    if (!referral) {
      return res.status(404).json({ error: 'Referral not found' });
    }
    res.json(referral);
  } catch (error) {
    next(error);
  }
});

// UPDATE
referralRouter.patch('/referrals/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdateReferralSchema.parse(data);
    const modified = await hooks.referrals.beforeUpdate?.(req.params.id, validated) ?? validated;
    const referral = await repositories.referral.update(req.params.id, version, modified);
    await hooks.referrals.afterUpdate?.(referral);
    res.json(referral);
  } catch (error) {
    next(error);
  }
});

// DELETE
referralRouter.delete('/referrals/:id', async (req, res, next) => {
  try {
    await hooks.referrals.beforeDelete?.(req.params.id);
    await repositories.referral.delete(req.params.id);
    await hooks.referrals.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

  referralRouter.post('/referrals/:id/transitions/contacted_agency', async (req, res) => {
    // TODO: Implement contacted_agency transition for referral
    // Required fields: none
    // Validate transition from pending to contacted_agency
    const { id } = req.params;
    res.json({ id, state: 'contacted_agency', ...req.body });
  });

  referralRouter.post('/referrals/:id/transitions/family_contacted_agency', async (req, res) => {
    // TODO: Implement family_contacted_agency transition for referral
    // Required fields: none
    // Validate transition from pending to family_contacted_agency
    const { id } = req.params;
    res.json({ id, state: 'family_contacted_agency', ...req.body });
  });

  referralRouter.post('/referrals/:id/transitions/appointment_scheduled', async (req, res) => {
    // TODO: Implement appointment_scheduled transition for referral
    // Required fields: none
    // Validate transition from contacted_agency to appointment_scheduled
    const { id } = req.params;
    res.json({ id, state: 'appointment_scheduled', ...req.body });
  });

  referralRouter.post('/referrals/:id/transitions/appointment_scheduled', async (req, res) => {
    // TODO: Implement appointment_scheduled transition for referral
    // Required fields: none
    // Validate transition from family_contacted_agency to appointment_scheduled
    const { id } = req.params;
    res.json({ id, state: 'appointment_scheduled', ...req.body });
  });

  referralRouter.post('/referrals/:id/transitions/services_received', async (req, res) => {
    // TODO: Implement services_received transition for referral
    // Required fields: none
    // Validate transition from appointment_scheduled to services_received
    const { id } = req.params;
    res.json({ id, state: 'services_received', ...req.body });
  });

  referralRouter.post('/referrals/:id/transitions/agency_unable_to_serve', async (req, res) => {
    // TODO: Implement agency_unable_to_serve transition for referral
    // Required fields: none
    // Validate transition from appointment_scheduled to agency_unable_to_serve
    const { id } = req.params;
    res.json({ id, state: 'agency_unable_to_serve', ...req.body });
  });