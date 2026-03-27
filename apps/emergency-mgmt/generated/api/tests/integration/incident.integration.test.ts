import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createIncidentData } from '../../../tests-shared/factories/incidentFactory.js';

describe('Incident API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/incidents', () => {
    it('should create a new incident', async () => {
      const data = createIncidentData();

      const response = await request(app)
        .post('/api/incidents')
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
        .post('/api/incidents')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate severity enum values', async () => {
      const data = { ...createIncidentData(), severity: 'invalid_value' };

      const response = await request(app)
        .post('/api/incidents')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('severity');
    });
  });

  describe('GET /api/incidents', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createIncidentData();
      const data2 = createIncidentData();

      await request(app).post('/api/incidents').send(data1);
      await request(app).post('/api/incidents').send(data2);

      const response = await request(app)
        .get('/api/incidents')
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
      const data = createIncidentData();
      await request(app).post('/api/incidents').send(data);

      const response = await request(app)
        .get('/api/incidents')
        .query({ filter: JSON.stringify({ title: data.title }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/incidents')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/incidents/:id', () => {
    it('should return single incident', async () => {
      const data = createIncidentData();
      const created = await request(app)
        .post('/api/incidents')
        .send(data);

      const response = await request(app)
        .get(`/api/incidents/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/incidents/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/incidents/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/incidents/:id', () => {
    it('should update incident', async () => {
      const data = createIncidentData();
      const created = await request(app)
        .post('/api/incidents')
        .send(data);

      const updates = { version: created.body.version, title: 'updated-value' };
      const response = await request(app)
        .patch(`/api/incidents/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        title: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/incidents/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, title: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/incidents/:id', () => {
    it('should soft delete incident', async () => {
      const data = createIncidentData();
      const created = await request(app)
        .post('/api/incidents')
        .send(data);

      await request(app)
        .delete(`/api/incidents/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/incidents/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/incidents/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


  describe('Assignment operations', () => {
    it('should assign incident to user', async () => {
      const data = createIncidentData();
      const created = await request(app)
        .post('/api/incidents')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      const response = await request(app)
        .post(`/api/incidents/${created.body.id}/assign`)
        .send({ user_id: userId })
        .expect(200);

      expect(response.body.assigned_to).toBe(userId);
      expect(response.body.assigned_at).toBeDefined();
    });

    it('should unassign incident', async () => {
      const data = createIncidentData();
      const created = await request(app)
        .post('/api/incidents')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      await request(app)
        .post(`/api/incidents/${created.body.id}/assign`)
        .send({ user_id: userId });

      const response = await request(app)
        .post(`/api/incidents/${created.body.id}/unassign`)
        .expect(200);

      expect(response.body.assigned_to).toBeNull();
    });
  });
});
