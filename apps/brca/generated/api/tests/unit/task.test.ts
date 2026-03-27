import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { taskRouter } from '../../routes/tasks.js';
import type { Task } from '../../schemas/Task.js';
import { createTaskData } from '../../../tests-shared/factories/taskFactory.js';
import { repositories } from '../../../../runtime/repositories.ts';

// Mock the database pool to prevent real connections in unit tests
vi.mock('../../../../runtime/database.ts', () => ({
  pool: {
    query: vi.fn(),
    connect: vi.fn(),
    end: vi.fn(),
  },
  createPool: vi.fn(),
}));

// Mock the repositories module
vi.mock('../../../../runtime/repositories.ts', () => ({
  repositories: {
    task: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Task API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockTask: Task = {
    id: 'test-id',
    ...createTaskData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const data = createTaskData();
      vi.mocked(repositories.task.create).mockResolvedValue(mockTask);

      const response = await request(app)
        .post('/api/tasks')
        .send(data)
        .expect(201);

      expect(repositories.task.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockTask);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.task.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/tasks', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockTask],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.task.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(repositories.task.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('should return single task', async () => {
      vi.mocked(repositories.task.findById).mockResolvedValue(mockTask);

      const response = await request(app)
        .get(`/api/tasks/${mockTask.id}`)
        .expect(200);

      expect(repositories.task.findById).toHaveBeenCalledWith(mockTask.id);
      expect(response.body).toMatchObject(mockTask);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.task.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/tasks/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('should update task', async () => {
      const updates = { task_number: 'updated value' };
      vi.mocked(repositories.task.update).mockResolvedValue({ ...mockTask, ...updates });

      const response = await request(app)
        .patch(`/api/tasks/${mockTask.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.task.update).toHaveBeenCalledWith(mockTask.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should soft delete task', async () => {
      vi.mocked(repositories.task.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/tasks/${mockTask.id}`)
        .expect(204);

      expect(repositories.task.delete).toHaveBeenCalledWith(mockTask.id);
    });
  });

});
