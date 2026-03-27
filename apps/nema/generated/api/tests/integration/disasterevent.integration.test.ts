import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createDisasterEventData } from '../../../tests-shared/factories/disastereventFactory.js';

describe('DisasterEvent API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/disasterevents', () => {
    it('should create a new disasterevent', async () => {
      const data = createDisasterEventData();

      const response = await request(app)
        .post('/api/disasterevents')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/disasterevents')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate disaster_type enum values', async () => {
      const data = { ...createDisasterEventData(), disaster_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/disasterevents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('disaster_type');
    });
  });

  describe('GET /api/disasterevents', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createDisasterEventData();
      const data2 = createDisasterEventData();

      await request(app).post('/api/disasterevents').send(data1);
      await request(app).post('/api/disasterevents').send(data2);

      const response = await request(app)
        .get('/api/disasterevents')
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
      const data = createDisasterEventData();
      await request(app).post('/api/disasterevents').send(data);

      const response = await request(app)
        .get('/api/disasterevents')
        .query({ filter: JSON.stringify({ disaster_number: data.disaster_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/disasterevents')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/disasterevents/:id', () => {
    it('should return single disasterevent', async () => {
      const data = createDisasterEventData();
      const created = await request(app)
        .post('/api/disasterevents')
        .send(data);

      const response = await request(app)
        .get(`/api/disasterevents/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/disasterevents/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/disasterevents/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/disasterevents/:id', () => {
    it('should update disasterevent', async () => {
      const data = createDisasterEventData();
      const created = await request(app)
        .post('/api/disasterevents')
        .send(data);

      const updates = { version: created.body.version, disaster_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/disasterevents/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        disaster_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/disasterevents/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, disaster_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/disasterevents/:id', () => {
    it('should soft delete disasterevent', async () => {
      const data = createDisasterEventData();
      const created = await request(app)
        .post('/api/disasterevents')
        .send(data);

      await request(app)
        .delete(`/api/disasterevents/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/disasterevents/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/disasterevents/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
