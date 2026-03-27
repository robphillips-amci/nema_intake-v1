import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createResourceData } from '../../../tests-shared/factories/resourceFactory.js';

describe('Resource API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/resources', () => {
    it('should create a new resource', async () => {
      const data = createResourceData();

      const response = await request(app)
        .post('/api/resources')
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
        .post('/api/resources')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate type enum values', async () => {
      const data = { ...createResourceData(), type: 'invalid_value' };

      const response = await request(app)
        .post('/api/resources')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('type');
    });
  });

  describe('GET /api/resources', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createResourceData();
      const data2 = createResourceData();

      await request(app).post('/api/resources').send(data1);
      await request(app).post('/api/resources').send(data2);

      const response = await request(app)
        .get('/api/resources')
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
      const data = createResourceData();
      await request(app).post('/api/resources').send(data);

      const response = await request(app)
        .get('/api/resources')
        .query({ filter: JSON.stringify({ name: data.name }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/resources')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/resources/:id', () => {
    it('should return single resource', async () => {
      const data = createResourceData();
      const created = await request(app)
        .post('/api/resources')
        .send(data);

      const response = await request(app)
        .get(`/api/resources/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/resources/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/resources/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/resources/:id', () => {
    it('should update resource', async () => {
      const data = createResourceData();
      const created = await request(app)
        .post('/api/resources')
        .send(data);

      const updates = { version: created.body.version, name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/resources/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        name: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/resources/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/resources/:id', () => {
    it('should soft delete resource', async () => {
      const data = createResourceData();
      const created = await request(app)
        .post('/api/resources')
        .send(data);

      await request(app)
        .delete(`/api/resources/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/resources/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/resources/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


  describe('Assignment operations', () => {
    it('should assign resource to user', async () => {
      const data = createResourceData();
      const created = await request(app)
        .post('/api/resources')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      const response = await request(app)
        .post(`/api/resources/${created.body.id}/assign`)
        .send({ user_id: userId })
        .expect(200);

      expect(response.body.assigned_to).toBe(userId);
      expect(response.body.assigned_at).toBeDefined();
    });

    it('should unassign resource', async () => {
      const data = createResourceData();
      const created = await request(app)
        .post('/api/resources')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      await request(app)
        .post(`/api/resources/${created.body.id}/assign`)
        .send({ user_id: userId });

      const response = await request(app)
        .post(`/api/resources/${created.body.id}/unassign`)
        .expect(200);

      expect(response.body.assigned_to).toBeNull();
    });
  });
});
