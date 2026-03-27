import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createProjectWorksheetData } from '../../../tests-shared/factories/projectworksheetFactory.js';

describe('ProjectWorksheet API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/projectworksheets', () => {
    it('should create a new projectworksheet', async () => {
      const data = createProjectWorksheetData();

      const response = await request(app)
        .post('/api/projectworksheets')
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
        .post('/api/projectworksheets')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate category enum values', async () => {
      const data = { ...createProjectWorksheetData(), category: 'invalid_value' };

      const response = await request(app)
        .post('/api/projectworksheets')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('category');
    });

    it('should validate project_size enum values', async () => {
      const data = { ...createProjectWorksheetData(), project_size: 'invalid_value' };

      const response = await request(app)
        .post('/api/projectworksheets')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('project_size');
    });

    it('should validate work_type enum values', async () => {
      const data = { ...createProjectWorksheetData(), work_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/projectworksheets')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('work_type');
    });
  });

  describe('GET /api/projectworksheets', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createProjectWorksheetData();
      const data2 = createProjectWorksheetData();

      await request(app).post('/api/projectworksheets').send(data1);
      await request(app).post('/api/projectworksheets').send(data2);

      const response = await request(app)
        .get('/api/projectworksheets')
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
      const data = createProjectWorksheetData();
      await request(app).post('/api/projectworksheets').send(data);

      const response = await request(app)
        .get('/api/projectworksheets')
        .query({ filter: JSON.stringify({ pw_number: data.pw_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/projectworksheets')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/projectworksheets/:id', () => {
    it('should return single projectworksheet', async () => {
      const data = createProjectWorksheetData();
      const created = await request(app)
        .post('/api/projectworksheets')
        .send(data);

      const response = await request(app)
        .get(`/api/projectworksheets/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/projectworksheets/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/projectworksheets/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/projectworksheets/:id', () => {
    it('should update projectworksheet', async () => {
      const data = createProjectWorksheetData();
      const created = await request(app)
        .post('/api/projectworksheets')
        .send(data);

      const updates = { version: created.body.version, pw_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/projectworksheets/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        pw_number: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/projectworksheets/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, pw_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/projectworksheets/:id', () => {
    it('should soft delete projectworksheet', async () => {
      const data = createProjectWorksheetData();
      const created = await request(app)
        .post('/api/projectworksheets')
        .send(data);

      await request(app)
        .delete(`/api/projectworksheets/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/projectworksheets/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/projectworksheets/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


  describe('Assignment operations', () => {
    it('should assign projectworksheet to user', async () => {
      const data = createProjectworksheetData();
      const created = await request(app)
        .post('/api/projectworksheets')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      const response = await request(app)
        .post(`/api/projectworksheets/${created.body.id}/assign`)
        .send({ user_id: userId })
        .expect(200);

      expect(response.body.assigned_to).toBe(userId);
      expect(response.body.assigned_at).toBeDefined();
    });

    it('should unassign projectworksheet', async () => {
      const data = createProjectworksheetData();
      const created = await request(app)
        .post('/api/projectworksheets')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      await request(app)
        .post(`/api/projectworksheets/${created.body.id}/assign`)
        .send({ user_id: userId });

      const response = await request(app)
        .post(`/api/projectworksheets/${created.body.id}/unassign`)
        .expect(200);

      expect(response.body.assigned_to).toBeNull();
    });
  });
});
