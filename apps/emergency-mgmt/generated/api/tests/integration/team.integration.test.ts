import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createTeamData } from '../../../tests-shared/factories/teamFactory.js';

describe('Team API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/teams', () => {
    it('should create a new team', async () => {
      const data = createTeamData();

      const response = await request(app)
        .post('/api/teams')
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
        .post('/api/teams')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate type enum values', async () => {
      const data = { ...createTeamData(), type: 'invalid_value' };

      const response = await request(app)
        .post('/api/teams')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('type');
    });
  });

  describe('GET /api/teams', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createTeamData();
      const data2 = createTeamData();

      await request(app).post('/api/teams').send(data1);
      await request(app).post('/api/teams').send(data2);

      const response = await request(app)
        .get('/api/teams')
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
      const data = createTeamData();
      await request(app).post('/api/teams').send(data);

      const response = await request(app)
        .get('/api/teams')
        .query({ filter: JSON.stringify({ name: data.name }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/teams')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/teams/:id', () => {
    it('should return single team', async () => {
      const data = createTeamData();
      const created = await request(app)
        .post('/api/teams')
        .send(data);

      const response = await request(app)
        .get(`/api/teams/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/teams/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/teams/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/teams/:id', () => {
    it('should update team', async () => {
      const data = createTeamData();
      const created = await request(app)
        .post('/api/teams')
        .send(data);

      const updates = { version: created.body.version, name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/teams/${created.body.id}`)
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
        .patch('/api/teams/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/teams/:id', () => {
    it('should soft delete team', async () => {
      const data = createTeamData();
      const created = await request(app)
        .post('/api/teams')
        .send(data);

      await request(app)
        .delete(`/api/teams/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/teams/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/teams/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


  describe('Assignment operations', () => {
    it('should assign team to user', async () => {
      const data = createTeamData();
      const created = await request(app)
        .post('/api/teams')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      const response = await request(app)
        .post(`/api/teams/${created.body.id}/assign`)
        .send({ user_id: userId })
        .expect(200);

      expect(response.body.assigned_to).toBe(userId);
      expect(response.body.assigned_at).toBeDefined();
    });

    it('should unassign team', async () => {
      const data = createTeamData();
      const created = await request(app)
        .post('/api/teams')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      await request(app)
        .post(`/api/teams/${created.body.id}/assign`)
        .send({ user_id: userId });

      const response = await request(app)
        .post(`/api/teams/${created.body.id}/unassign`)
        .expect(200);

      expect(response.body.assigned_to).toBeNull();
    });
  });
});
