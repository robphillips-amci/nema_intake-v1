import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createDamageAssessmentData } from '../../../tests-shared/factories/damageassessmentFactory.js';

describe('DamageAssessment API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/damageassessments', () => {
    it('should create a new damageassessment', async () => {
      const data = createDamageAssessmentData();

      const response = await request(app)
        .post('/api/damageassessments')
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
        .post('/api/damageassessments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate damage_category enum values', async () => {
      const data = { ...createDamageAssessmentData(), damage_category: 'invalid_value' };

      const response = await request(app)
        .post('/api/damageassessments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('damage_category');
    });

    it('should validate preliminary_eligibility enum values', async () => {
      const data = { ...createDamageAssessmentData(), preliminary_eligibility: 'invalid_value' };

      const response = await request(app)
        .post('/api/damageassessments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('preliminary_eligibility');
    });

    it('should validate recommended_category enum values', async () => {
      const data = { ...createDamageAssessmentData(), recommended_category: 'invalid_value' };

      const response = await request(app)
        .post('/api/damageassessments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('recommended_category');
    });
  });

  describe('GET /api/damageassessments', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createDamageAssessmentData();
      const data2 = createDamageAssessmentData();

      await request(app).post('/api/damageassessments').send(data1);
      await request(app).post('/api/damageassessments').send(data2);

      const response = await request(app)
        .get('/api/damageassessments')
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
      const data = createDamageAssessmentData();
      await request(app).post('/api/damageassessments').send(data);

      const response = await request(app)
        .get('/api/damageassessments')
        .query({ filter: JSON.stringify({ assessment_id: data.assessment_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/damageassessments')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/damageassessments/:id', () => {
    it('should return single damageassessment', async () => {
      const data = createDamageAssessmentData();
      const created = await request(app)
        .post('/api/damageassessments')
        .send(data);

      const response = await request(app)
        .get(`/api/damageassessments/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/damageassessments/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/damageassessments/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/damageassessments/:id', () => {
    it('should update damageassessment', async () => {
      const data = createDamageAssessmentData();
      const created = await request(app)
        .post('/api/damageassessments')
        .send(data);

      const updates = { version: created.body.version, disaster_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/damageassessments/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        disaster_number: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/damageassessments/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, disaster_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/damageassessments/:id', () => {
    it('should soft delete damageassessment', async () => {
      const data = createDamageAssessmentData();
      const created = await request(app)
        .post('/api/damageassessments')
        .send(data);

      await request(app)
        .delete(`/api/damageassessments/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/damageassessments/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/damageassessments/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


  describe('Assignment operations', () => {
    it('should assign damageassessment to user', async () => {
      const data = createDamageassessmentData();
      const created = await request(app)
        .post('/api/damageassessments')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      const response = await request(app)
        .post(`/api/damageassessments/${created.body.id}/assign`)
        .send({ user_id: userId })
        .expect(200);

      expect(response.body.assigned_to).toBe(userId);
      expect(response.body.assigned_at).toBeDefined();
    });

    it('should unassign damageassessment', async () => {
      const data = createDamageassessmentData();
      const created = await request(app)
        .post('/api/damageassessments')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      await request(app)
        .post(`/api/damageassessments/${created.body.id}/assign`)
        .send({ user_id: userId });

      const response = await request(app)
        .post(`/api/damageassessments/${created.body.id}/unassign`)
        .expect(200);

      expect(response.body.assigned_to).toBeNull();
    });
  });
});
