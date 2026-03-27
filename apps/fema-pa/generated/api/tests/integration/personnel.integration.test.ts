import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createPersonnelData } from '../../../tests-shared/factories/personnelFactory.js';

describe('Personnel API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/personnels', () => {
    it('should create a new personnel', async () => {
      const data = createPersonnelData();

      const response = await request(app)
        .post('/api/personnels')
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
        .post('/api/personnels')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate budget_status enum values', async () => {
      const data = { ...createPersonnelData(), budget_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/personnels')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('budget_status');
    });

    it('should validate employment_type enum values', async () => {
      const data = { ...createPersonnelData(), employment_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/personnels')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('employment_type');
    });
  });

  describe('GET /api/personnels', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createPersonnelData();
      const data2 = createPersonnelData();

      await request(app).post('/api/personnels').send(data1);
      await request(app).post('/api/personnels').send(data2);

      const response = await request(app)
        .get('/api/personnels')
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
      const data = createPersonnelData();
      await request(app).post('/api/personnels').send(data);

      const response = await request(app)
        .get('/api/personnels')
        .query({ filter: JSON.stringify({ employee_id: data.employee_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/personnels')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/personnels/:id', () => {
    it('should return single personnel', async () => {
      const data = createPersonnelData();
      const created = await request(app)
        .post('/api/personnels')
        .send(data);

      const response = await request(app)
        .get(`/api/personnels/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/personnels/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/personnels/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/personnels/:id', () => {
    it('should update personnel', async () => {
      const data = createPersonnelData();
      const created = await request(app)
        .post('/api/personnels')
        .send(data);

      const updates = { version: created.body.version, full_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/personnels/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        full_name: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/personnels/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, full_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/personnels/:id', () => {
    it('should soft delete personnel', async () => {
      const data = createPersonnelData();
      const created = await request(app)
        .post('/api/personnels')
        .send(data);

      await request(app)
        .delete(`/api/personnels/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/personnels/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/personnels/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
