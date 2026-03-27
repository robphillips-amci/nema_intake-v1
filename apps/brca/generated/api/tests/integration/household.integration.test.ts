import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createHouseholdData } from '../../../tests-shared/factories/householdFactory.js';

describe('Household API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/households', () => {
    it('should create a new household', async () => {
      const data = createHouseholdData();

      const response = await request(app)
        .post('/api/households')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/households')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate preferred_contact_method enum values', async () => {
      const data = { ...createHouseholdData(), preferred_contact_method: 'invalid_value' };

      const response = await request(app)
        .post('/api/households')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('preferred_contact_method');
    });

    it('should validate preferred_language enum values', async () => {
      const data = { ...createHouseholdData(), preferred_language: 'invalid_value' };

      const response = await request(app)
        .post('/api/households')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('preferred_language');
    });

    it('should validate status enum values', async () => {
      const data = { ...createHouseholdData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/households')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/households', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createHouseholdData();
      const data2 = createHouseholdData();

      await request(app).post('/api/households').send(data1);
      await request(app).post('/api/households').send(data2);

      const response = await request(app)
        .get('/api/households')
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
      const data = createHouseholdData();
      await request(app).post('/api/households').send(data);

      const response = await request(app)
        .get('/api/households')
        .query({ filter: JSON.stringify({ household_number: data.household_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/households')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/households/:id', () => {
    it('should return single household', async () => {
      const data = createHouseholdData();
      const created = await request(app)
        .post('/api/households')
        .send(data);

      const response = await request(app)
        .get(`/api/households/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/households/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/households/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/households/:id', () => {
    it('should update household', async () => {
      const data = createHouseholdData();
      const created = await request(app)
        .post('/api/households')
        .send(data);

      const updates = { version: created.body.version, household_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/households/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        household_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/households/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, household_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/households/:id', () => {
    it('should soft delete household', async () => {
      const data = createHouseholdData();
      const created = await request(app)
        .post('/api/households')
        .send(data);

      await request(app)
        .delete(`/api/households/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/households/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/households/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
