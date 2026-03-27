import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createReferralData } from '../../../tests-shared/factories/referralFactory.js';

describe('Referral API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/referrals', () => {
    it('should create a new referral', async () => {
      const data = createReferralData();

      const response = await request(app)
        .post('/api/referrals')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/referrals')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate service_category enum values', async () => {
      const data = { ...createReferralData(), service_category: 'invalid_value' };

      const response = await request(app)
        .post('/api/referrals')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('service_category');
    });

    it('should validate urgency enum values', async () => {
      const data = { ...createReferralData(), urgency: 'invalid_value' };

      const response = await request(app)
        .post('/api/referrals')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('urgency');
    });

    it('should validate referral_method enum values', async () => {
      const data = { ...createReferralData(), referral_method: 'invalid_value' };

      const response = await request(app)
        .post('/api/referrals')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('referral_method');
    });

    it('should validate status enum values', async () => {
      const data = { ...createReferralData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/referrals')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/referrals', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createReferralData();
      const data2 = createReferralData();

      await request(app).post('/api/referrals').send(data1);
      await request(app).post('/api/referrals').send(data2);

      const response = await request(app)
        .get('/api/referrals')
        .expect(200);

      expect(response.body).toMatchObject({
        data: expect.arrayContaining([
          expect.objectContaining(data1),
          expect.objectContaining(data2)
        ]),
        meta: {
          page: 1,
          limit: 50,
          total: 2,
          totalPages: 1
        }
      });
    });

    it('should filter results', async () => {
      const data = createReferralData();
      await request(app).post('/api/referrals').send(data);

      const response = await request(app)
        .get('/api/referrals')
        .query({ filter: JSON.stringify({ referral_number: data.referral_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/referrals')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/referrals/:id', () => {
    it('should return single referral', async () => {
      const data = createReferralData();
      const created = await request(app)
        .post('/api/referrals')
        .send(data);

      const response = await request(app)
        .get(`/api/referrals/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/referrals/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/referrals/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/referrals/:id', () => {
    it('should update referral', async () => {
      const data = createReferralData();
      const created = await request(app)
        .post('/api/referrals')
        .send(data);

      const updates = { version: created.body.version, referral_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/referrals/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        referral_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/referrals/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, referral_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/referrals/:id', () => {
    it('should soft delete referral', async () => {
      const data = createReferralData();
      const created = await request(app)
        .post('/api/referrals')
        .send(data);

      await request(app)
        .delete(`/api/referrals/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/referrals/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/referrals/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
