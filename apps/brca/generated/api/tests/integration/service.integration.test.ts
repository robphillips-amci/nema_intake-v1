import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createServiceData } from '../../../tests-shared/factories/serviceFactory.js';

describe('Service API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/services', () => {
    it('should create a new service', async () => {
      const data = createServiceData();

      const response = await request(app)
        .post('/api/services')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/services')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate service_category enum values', async () => {
      const data = { ...createServiceData(), service_category: 'invalid_value' };

      const response = await request(app)
        .post('/api/services')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('service_category');
    });

    it('should validate funding_source enum values', async () => {
      const data = { ...createServiceData(), funding_source: 'invalid_value' };

      const response = await request(app)
        .post('/api/services')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('funding_source');
    });

    it('should validate location enum values', async () => {
      const data = { ...createServiceData(), location: 'invalid_value' };

      const response = await request(app)
        .post('/api/services')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('location');
    });
  });

  describe('GET /api/services', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createServiceData();
      const data2 = createServiceData();

      await request(app).post('/api/services').send(data1);
      await request(app).post('/api/services').send(data2);

      const response = await request(app)
        .get('/api/services')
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
      const data = createServiceData();
      await request(app).post('/api/services').send(data);

      const response = await request(app)
        .get('/api/services')
        .query({ filter: JSON.stringify({ service_number: data.service_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/services')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/services/:id', () => {
    it('should return single service', async () => {
      const data = createServiceData();
      const created = await request(app)
        .post('/api/services')
        .send(data);

      const response = await request(app)
        .get(`/api/services/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/services/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/services/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/services/:id', () => {
    it('should update service', async () => {
      const data = createServiceData();
      const created = await request(app)
        .post('/api/services')
        .send(data);

      const updates = { version: created.body.version, service_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/services/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        service_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/services/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, service_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/services/:id', () => {
    it('should soft delete service', async () => {
      const data = createServiceData();
      const created = await request(app)
        .post('/api/services')
        .send(data);

      await request(app)
        .delete(`/api/services/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/services/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/services/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
