import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createDocumentationData } from '../../../tests-shared/factories/documentationFactory.js';

describe('Documentation API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/documentations', () => {
    it('should create a new documentation', async () => {
      const data = createDocumentationData();

      const response = await request(app)
        .post('/api/documentations')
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
        .post('/api/documentations')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate document_type enum values', async () => {
      const data = { ...createDocumentationData(), document_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/documentations')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('document_type');
    });
  });

  describe('GET /api/documentations', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createDocumentationData();
      const data2 = createDocumentationData();

      await request(app).post('/api/documentations').send(data1);
      await request(app).post('/api/documentations').send(data2);

      const response = await request(app)
        .get('/api/documentations')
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
      const data = createDocumentationData();
      await request(app).post('/api/documentations').send(data);

      const response = await request(app)
        .get('/api/documentations')
        .query({ filter: JSON.stringify({ project_worksheet_id: data.project_worksheet_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/documentations')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/documentations/:id', () => {
    it('should return single documentation', async () => {
      const data = createDocumentationData();
      const created = await request(app)
        .post('/api/documentations')
        .send(data);

      const response = await request(app)
        .get(`/api/documentations/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/documentations/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/documentations/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/documentations/:id', () => {
    it('should update documentation', async () => {
      const data = createDocumentationData();
      const created = await request(app)
        .post('/api/documentations')
        .send(data);

      const updates = { version: created.body.version, file_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/documentations/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        file_name: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/documentations/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, file_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/documentations/:id', () => {
    it('should soft delete documentation', async () => {
      const data = createDocumentationData();
      const created = await request(app)
        .post('/api/documentations')
        .send(data);

      await request(app)
        .delete(`/api/documentations/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/documentations/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/documentations/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
