import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createTaskData } from '../../../tests-shared/factories/taskFactory.js';

describe('Task API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const data = createTaskData();

      const response = await request(app)
        .post('/api/tasks')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate task_type enum values', async () => {
      const data = { ...createTaskData(), task_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/tasks')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('task_type');
    });

    it('should validate priority enum values', async () => {
      const data = { ...createTaskData(), priority: 'invalid_value' };

      const response = await request(app)
        .post('/api/tasks')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('priority');
    });

    it('should validate status enum values', async () => {
      const data = { ...createTaskData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/tasks')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/tasks', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createTaskData();
      const data2 = createTaskData();

      await request(app).post('/api/tasks').send(data1);
      await request(app).post('/api/tasks').send(data2);

      const response = await request(app)
        .get('/api/tasks')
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
      const data = createTaskData();
      await request(app).post('/api/tasks').send(data);

      const response = await request(app)
        .get('/api/tasks')
        .query({ filter: JSON.stringify({ task_number: data.task_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('should return single task', async () => {
      const data = createTaskData();
      const created = await request(app)
        .post('/api/tasks')
        .send(data);

      const response = await request(app)
        .get(`/api/tasks/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/tasks/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/tasks/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('should update task', async () => {
      const data = createTaskData();
      const created = await request(app)
        .post('/api/tasks')
        .send(data);

      const updates = { version: created.body.version, task_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/tasks/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        task_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/tasks/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, task_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should soft delete task', async () => {
      const data = createTaskData();
      const created = await request(app)
        .post('/api/tasks')
        .send(data);

      await request(app)
        .delete(`/api/tasks/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/tasks/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/tasks/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
