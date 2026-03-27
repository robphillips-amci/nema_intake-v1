import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createEligibilityDeterminationData } from '../../../tests-shared/factories/eligibilitydeterminationFactory.js';

describe('EligibilityDetermination API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/eligibilitydeterminations', () => {
    it('should create a new eligibilitydetermination', async () => {
      const data = createEligibilityDeterminationData();

      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate status enum values', async () => {
      const data = { ...createEligibilityDeterminationData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });

    it('should validate determination_method enum values', async () => {
      const data = { ...createEligibilityDeterminationData(), determination_method: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('determination_method');
    });

    it('should validate categorical_basis enum values', async () => {
      const data = { ...createEligibilityDeterminationData(), categorical_basis: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('categorical_basis');
    });
  });

  describe('GET /api/eligibilitydeterminations', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createEligibilityDeterminationData();
      const data2 = createEligibilityDeterminationData();

      await request(app).post('/api/eligibilitydeterminations').send(data1);
      await request(app).post('/api/eligibilitydeterminations').send(data2);

      const response = await request(app)
        .get('/api/eligibilitydeterminations')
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
      const data = createEligibilityDeterminationData();
      await request(app).post('/api/eligibilitydeterminations').send(data);

      const response = await request(app)
        .get('/api/eligibilitydeterminations')
        .query({ filter: JSON.stringify({ determination_number: data.determination_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/eligibilitydeterminations')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/eligibilitydeterminations/:id', () => {
    it('should return single eligibilitydetermination', async () => {
      const data = createEligibilityDeterminationData();
      const created = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data);

      const response = await request(app)
        .get(`/api/eligibilitydeterminations/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/eligibilitydeterminations/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/eligibilitydeterminations/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/eligibilitydeterminations/:id', () => {
    it('should update eligibilitydetermination', async () => {
      const data = createEligibilityDeterminationData();
      const created = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data);

      const updates = { version: created.body.version, determination_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/eligibilitydeterminations/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        determination_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/eligibilitydeterminations/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, determination_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/eligibilitydeterminations/:id', () => {
    it('should soft delete eligibilitydetermination', async () => {
      const data = createEligibilityDeterminationData();
      const created = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data);

      await request(app)
        .delete(`/api/eligibilitydeterminations/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/eligibilitydeterminations/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/eligibilitydeterminations/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
