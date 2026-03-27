import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createMutualAidAgreementData } from '../../../tests-shared/factories/mutualaidagreementFactory.js';

describe('MutualAidAgreement API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/mutualaidagreements', () => {
    it('should create a new mutualaidagreement', async () => {
      const data = createMutualAidAgreementData();

      const response = await request(app)
        .post('/api/mutualaidagreements')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });
      expect(response.body.created_at).toBeDefined();
      expect(response.body.updated_at).toBeDefined();
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/mutualaidagreements')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate agreement_type enum values', async () => {
      const data = { ...createMutualAidAgreementData(), agreement_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/mutualaidagreements')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('agreement_type');
    });
  });

  describe('GET /api/mutualaidagreements', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createMutualAidAgreementData();
      const data2 = createMutualAidAgreementData();

      await request(app).post('/api/mutualaidagreements').send(data1);
      await request(app).post('/api/mutualaidagreements').send(data2);

      const response = await request(app)
        .get('/api/mutualaidagreements')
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
      const data = createMutualAidAgreementData();
      await request(app).post('/api/mutualaidagreements').send(data);

      const response = await request(app)
        .get('/api/mutualaidagreements')
        .query({ filter: JSON.stringify({ agreement_type: data.agreement_type }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/mutualaidagreements')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/mutualaidagreements/:id', () => {
    it('should return single mutualaidagreement', async () => {
      const data = createMutualAidAgreementData();
      const created = await request(app)
        .post('/api/mutualaidagreements')
        .send(data);

      const response = await request(app)
        .get(`/api/mutualaidagreements/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/mutualaidagreements/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/mutualaidagreements/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/mutualaidagreements/:id', () => {
    it('should update mutualaidagreement', async () => {
      const data = createMutualAidAgreementData();
      const created = await request(app)
        .post('/api/mutualaidagreements')
        .send(data);

      const updates = { version: created.body.version, agreement_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/mutualaidagreements/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        agreement_name: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/mutualaidagreements/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, agreement_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/mutualaidagreements/:id', () => {
    it('should soft delete mutualaidagreement', async () => {
      const data = createMutualAidAgreementData();
      const created = await request(app)
        .post('/api/mutualaidagreements')
        .send(data);

      await request(app)
        .delete(`/api/mutualaidagreements/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/mutualaidagreements/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/mutualaidagreements/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
