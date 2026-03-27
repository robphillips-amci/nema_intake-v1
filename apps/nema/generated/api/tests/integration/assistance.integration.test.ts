import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createAssistanceData } from '../../../tests-shared/factories/assistanceFactory.js';

describe('Assistance API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/assistances', () => {
    it('should create a new assistance', async () => {
      const data = createAssistanceData();

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/assistances')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate status enum values', async () => {
      const data = { ...createAssistanceData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });

    it('should validate assistance_type enum values', async () => {
      const data = { ...createAssistanceData(), assistance_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('assistance_type');
    });

    it('should validate dob_category enum values', async () => {
      const data = { ...createAssistanceData(), dob_category: 'invalid_value' };

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('dob_category');
    });

    it('should validate dob_purpose enum values', async () => {
      const data = { ...createAssistanceData(), dob_purpose: 'invalid_value' };

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('dob_purpose');
    });

    it('should validate source enum values', async () => {
      const data = { ...createAssistanceData(), source: 'invalid_value' };

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('source');
    });
  });

  describe('GET /api/assistances', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createAssistanceData();
      const data2 = createAssistanceData();

      await request(app).post('/api/assistances').send(data1);
      await request(app).post('/api/assistances').send(data2);

      const response = await request(app)
        .get('/api/assistances')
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
      const data = createAssistanceData();
      await request(app).post('/api/assistances').send(data);

      const response = await request(app)
        .get('/api/assistances')
        .query({ filter: JSON.stringify({ disaster_event_id: data.disaster_event_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/assistances')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/assistances/:id', () => {
    it('should return single assistance', async () => {
      const data = createAssistanceData();
      const created = await request(app)
        .post('/api/assistances')
        .send(data);

      const response = await request(app)
        .get(`/api/assistances/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/assistances/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/assistances/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/assistances/:id', () => {
    it('should update assistance', async () => {
      const data = createAssistanceData();
      const created = await request(app)
        .post('/api/assistances')
        .send(data);

      const updates = { version: created.body.version, assistance_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/assistances/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        assistance_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/assistances/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, assistance_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/assistances/:id', () => {
    it('should soft delete assistance', async () => {
      const data = createAssistanceData();
      const created = await request(app)
        .post('/api/assistances')
        .send(data);

      await request(app)
        .delete(`/api/assistances/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/assistances/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/assistances/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
