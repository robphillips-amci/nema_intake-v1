import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createFamilyCaseData } from '../../../tests-shared/factories/familycaseFactory.js';

describe('FamilyCase API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/familycases', () => {
    it('should create a new familycase', async () => {
      const data = createFamilyCaseData();

      const response = await request(app)
        .post('/api/familycases')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/familycases')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate case_type enum values', async () => {
      const data = { ...createFamilyCaseData(), case_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/familycases')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('case_type');
    });

    it('should validate status enum values', async () => {
      const data = { ...createFamilyCaseData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/familycases')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });

    it('should validate contact_frequency enum values', async () => {
      const data = { ...createFamilyCaseData(), contact_frequency: 'invalid_value' };

      const response = await request(app)
        .post('/api/familycases')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('contact_frequency');
    });

    it('should validate closure_reason enum values', async () => {
      const data = { ...createFamilyCaseData(), closure_reason: 'invalid_value' };

      const response = await request(app)
        .post('/api/familycases')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('closure_reason');
    });
  });

  describe('GET /api/familycases', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createFamilyCaseData();
      const data2 = createFamilyCaseData();

      await request(app).post('/api/familycases').send(data1);
      await request(app).post('/api/familycases').send(data2);

      const response = await request(app)
        .get('/api/familycases')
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
      const data = createFamilyCaseData();
      await request(app).post('/api/familycases').send(data);

      const response = await request(app)
        .get('/api/familycases')
        .query({ filter: JSON.stringify({ case_number: data.case_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/familycases')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/familycases/:id', () => {
    it('should return single familycase', async () => {
      const data = createFamilyCaseData();
      const created = await request(app)
        .post('/api/familycases')
        .send(data);

      const response = await request(app)
        .get(`/api/familycases/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/familycases/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/familycases/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/familycases/:id', () => {
    it('should update familycase', async () => {
      const data = createFamilyCaseData();
      const created = await request(app)
        .post('/api/familycases')
        .send(data);

      const updates = { version: created.body.version, case_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/familycases/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        case_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/familycases/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, case_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/familycases/:id', () => {
    it('should soft delete familycase', async () => {
      const data = createFamilyCaseData();
      const created = await request(app)
        .post('/api/familycases')
        .send(data);

      await request(app)
        .delete(`/api/familycases/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/familycases/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/familycases/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
