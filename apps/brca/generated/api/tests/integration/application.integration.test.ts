import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createApplicationData } from '../../../tests-shared/factories/applicationFactory.js';

describe('Application API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/applications', () => {
    it('should create a new application', async () => {
      const data = createApplicationData();

      const response = await request(app)
        .post('/api/applications')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/applications')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate application_method enum values', async () => {
      const data = { ...createApplicationData(), application_method: 'invalid_value' };

      const response = await request(app)
        .post('/api/applications')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('application_method');
    });

    it('should validate status enum values', async () => {
      const data = { ...createApplicationData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/applications')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/applications', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createApplicationData();
      const data2 = createApplicationData();

      await request(app).post('/api/applications').send(data1);
      await request(app).post('/api/applications').send(data2);

      const response = await request(app)
        .get('/api/applications')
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
      const data = createApplicationData();
      await request(app).post('/api/applications').send(data);

      const response = await request(app)
        .get('/api/applications')
        .query({ filter: JSON.stringify({ application_number: data.application_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/applications')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/applications/:id', () => {
    it('should return single application', async () => {
      const data = createApplicationData();
      const created = await request(app)
        .post('/api/applications')
        .send(data);

      const response = await request(app)
        .get(`/api/applications/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/applications/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/applications/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/applications/:id', () => {
    it('should update application', async () => {
      const data = createApplicationData();
      const created = await request(app)
        .post('/api/applications')
        .send(data);

      const updates = { version: created.body.version, application_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/applications/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        application_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/applications/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, application_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/applications/:id', () => {
    it('should soft delete application', async () => {
      const data = createApplicationData();
      const created = await request(app)
        .post('/api/applications')
        .send(data);

      await request(app)
        .delete(`/api/applications/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/applications/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/applications/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
