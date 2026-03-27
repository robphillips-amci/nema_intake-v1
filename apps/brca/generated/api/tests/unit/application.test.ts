import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { applicationRouter } from '../../routes/applications.js';
import type { Application } from '../../schemas/Application.js';
import { createApplicationData } from '../../../tests-shared/factories/applicationFactory.js';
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
    application: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Application API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockApplication: Application = {
    id: 'test-id',
    ...createApplicationData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/applications', () => {
    it('should create a new application', async () => {
      const data = createApplicationData();
      vi.mocked(repositories.application.create).mockResolvedValue(mockApplication);

      const response = await request(app)
        .post('/api/applications')
        .send(data)
        .expect(201);

      expect(repositories.application.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockApplication);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/applications')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.application.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/applications', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockApplication],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.application.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/applications')
        .expect(200);

      expect(repositories.application.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/applications/:id', () => {
    it('should return single application', async () => {
      vi.mocked(repositories.application.findById).mockResolvedValue(mockApplication);

      const response = await request(app)
        .get(`/api/applications/${mockApplication.id}`)
        .expect(200);

      expect(repositories.application.findById).toHaveBeenCalledWith(mockApplication.id);
      expect(response.body).toMatchObject(mockApplication);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.application.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/applications/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/applications/:id', () => {
    it('should update application', async () => {
      const updates = { application_number: 'updated value' };
      vi.mocked(repositories.application.update).mockResolvedValue({ ...mockApplication, ...updates });

      const response = await request(app)
        .patch(`/api/applications/${mockApplication.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.application.update).toHaveBeenCalledWith(mockApplication.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/applications/:id', () => {
    it('should soft delete application', async () => {
      vi.mocked(repositories.application.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/applications/${mockApplication.id}`)
        .expect(204);

      expect(repositories.application.delete).toHaveBeenCalledWith(mockApplication.id);
    });
  });

});
