import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createDocumentVersionData } from '../../../tests-shared/factories/documentversionFactory.js';

describe('DocumentVersion API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/documentversions', () => {
    it('should create a new documentversion', async () => {
      const data = createDocumentVersionData();

      const response = await request(app)
        .post('/api/documentversions')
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
        .post('/api/documentversions')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

  });

  describe('GET /api/documentversions', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createDocumentVersionData();
      const data2 = createDocumentVersionData();

      await request(app).post('/api/documentversions').send(data1);
      await request(app).post('/api/documentversions').send(data2);

      const response = await request(app)
        .get('/api/documentversions')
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
      const data = createDocumentVersionData();
      await request(app).post('/api/documentversions').send(data);

      const response = await request(app)
        .get('/api/documentversions')
        .query({ filter: JSON.stringify({ document_ref: data.document_ref }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/documentversions')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/documentversions/:id', () => {
    it('should return single documentversion', async () => {
      const data = createDocumentVersionData();
      const created = await request(app)
        .post('/api/documentversions')
        .send(data);

      const response = await request(app)
        .get(`/api/documentversions/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/documentversions/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/documentversions/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/documentversions/:id', () => {
    it('should update documentversion', async () => {
      const data = createDocumentVersionData();
      const created = await request(app)
        .post('/api/documentversions')
        .send(data);

      const updates = { version: created.body.version, content: 'updated-value' };
      const response = await request(app)
        .patch(`/api/documentversions/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        content: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/documentversions/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, content: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/documentversions/:id', () => {
    it('should soft delete documentversion', async () => {
      const data = createDocumentVersionData();
      const created = await request(app)
        .post('/api/documentversions')
        .send(data);

      await request(app)
        .delete(`/api/documentversions/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/documentversions/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/documentversions/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
