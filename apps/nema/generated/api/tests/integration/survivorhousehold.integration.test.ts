import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createSurvivorHouseholdData } from '../../../tests-shared/factories/survivorhouseholdFactory.js';

describe('SurvivorHousehold API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/survivorhouseholds', () => {
    it('should create a new survivorhousehold', async () => {
      const data = createSurvivorHouseholdData();

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate owns_or_rents enum values', async () => {
      const data = { ...createSurvivorHouseholdData(), owns_or_rents: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('owns_or_rents');
    });

    it('should validate damage_level enum values', async () => {
      const data = { ...createSurvivorHouseholdData(), damage_level: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('damage_level');
    });

    it('should validate water_damage_height enum values', async () => {
      const data = { ...createSurvivorHouseholdData(), water_damage_height: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('water_damage_height');
    });

    it('should validate insurance_claim_status enum values', async () => {
      const data = { ...createSurvivorHouseholdData(), insurance_claim_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('insurance_claim_status');
    });

    it('should validate status enum values', async () => {
      const data = { ...createSurvivorHouseholdData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/survivorhouseholds', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createSurvivorHouseholdData();
      const data2 = createSurvivorHouseholdData();

      await request(app).post('/api/survivorhouseholds').send(data1);
      await request(app).post('/api/survivorhouseholds').send(data2);

      const response = await request(app)
        .get('/api/survivorhouseholds')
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
      const data = createSurvivorHouseholdData();
      await request(app).post('/api/survivorhouseholds').send(data);

      const response = await request(app)
        .get('/api/survivorhouseholds')
        .query({ filter: JSON.stringify({ disaster_event_id: data.disaster_event_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/survivorhouseholds')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/survivorhouseholds/:id', () => {
    it('should return single survivorhousehold', async () => {
      const data = createSurvivorHouseholdData();
      const created = await request(app)
        .post('/api/survivorhouseholds')
        .send(data);

      const response = await request(app)
        .get(`/api/survivorhouseholds/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/survivorhouseholds/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/survivorhouseholds/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/survivorhouseholds/:id', () => {
    it('should update survivorhousehold', async () => {
      const data = createSurvivorHouseholdData();
      const created = await request(app)
        .post('/api/survivorhouseholds')
        .send(data);

      const updates = { version: created.body.version, household_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/survivorhouseholds/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        household_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/survivorhouseholds/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, household_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/survivorhouseholds/:id', () => {
    it('should soft delete survivorhousehold', async () => {
      const data = createSurvivorHouseholdData();
      const created = await request(app)
        .post('/api/survivorhouseholds')
        .send(data);

      await request(app)
        .delete(`/api/survivorhouseholds/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/survivorhouseholds/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/survivorhouseholds/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
