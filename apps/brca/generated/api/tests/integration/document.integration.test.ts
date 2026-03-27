import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createDocumentData } from '../../../tests-shared/factories/documentFactory.js';

describe('Document API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/documents', () => {
    it('should create a new document', async () => {
      const data = createDocumentData();

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/documents')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate document_type enum values', async () => {
      const data = { ...createDocumentData(), document_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('document_type');
    });

    it('should validate document_category enum values', async () => {
      const data = { ...createDocumentData(), document_category: 'invalid_value' };

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('document_category');
    });

    it('should validate upload_method enum values', async () => {
      const data = { ...createDocumentData(), upload_method: 'invalid_value' };

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('upload_method');
    });

    it('should validate signature_status enum values', async () => {
      const data = { ...createDocumentData(), signature_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('signature_status');
    });

    it('should validate signature_method enum values', async () => {
      const data = { ...createDocumentData(), signature_method: 'invalid_value' };

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('signature_method');
    });
  });

  describe('GET /api/documents', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createDocumentData();
      const data2 = createDocumentData();

      await request(app).post('/api/documents').send(data1);
      await request(app).post('/api/documents').send(data2);

      const response = await request(app)
        .get('/api/documents')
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
      const data = createDocumentData();
      await request(app).post('/api/documents').send(data);

      const response = await request(app)
        .get('/api/documents')
        .query({ filter: JSON.stringify({ document_number: data.document_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/documents')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/documents/:id', () => {
    it('should return single document', async () => {
      const data = createDocumentData();
      const created = await request(app)
        .post('/api/documents')
        .send(data);

      const response = await request(app)
        .get(`/api/documents/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/documents/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/documents/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/documents/:id', () => {
    it('should update document', async () => {
      const data = createDocumentData();
      const created = await request(app)
        .post('/api/documents')
        .send(data);

      const updates = { version: created.body.version, document_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/documents/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        document_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/documents/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, document_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/documents/:id', () => {
    it('should soft delete document', async () => {
      const data = createDocumentData();
      const created = await request(app)
        .post('/api/documents')
        .send(data);

      await request(app)
        .delete(`/api/documents/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/documents/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/documents/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
