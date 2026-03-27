import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { documentationRouter } from '../../routes/documentations.js';
import type { Documentation } from '../../schemas/Documentation.js';
import { createDocumentationData } from '../../../tests-shared/factories/documentationFactory.js';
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
    documentation: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Documentation API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockDocumentation: Documentation = {
    id: 'test-id',
    ...createDocumentationData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/documentations', () => {
    it('should create a new documentation', async () => {
      const data = createDocumentationData();
      vi.mocked(repositories.documentation.create).mockResolvedValue(mockDocumentation);

      const response = await request(app)
        .post('/api/documentations')
        .send(data)
        .expect(201);

      expect(repositories.documentation.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockDocumentation);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/documentations')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.documentation.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/documentations', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockDocumentation],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.documentation.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/documentations')
        .expect(200);

      expect(repositories.documentation.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/documentations/:id', () => {
    it('should return single documentation', async () => {
      vi.mocked(repositories.documentation.findById).mockResolvedValue(mockDocumentation);

      const response = await request(app)
        .get(`/api/documentations/${mockDocumentation.id}`)
        .expect(200);

      expect(repositories.documentation.findById).toHaveBeenCalledWith(mockDocumentation.id);
      expect(response.body).toMatchObject(mockDocumentation);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.documentation.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/documentations/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/documentations/:id', () => {
    it('should update documentation', async () => {
      const updates = { file_name: 'updated value' };
      vi.mocked(repositories.documentation.update).mockResolvedValue({ ...mockDocumentation, ...updates });

      const response = await request(app)
        .patch(`/api/documentations/${mockDocumentation.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.documentation.update).toHaveBeenCalledWith(mockDocumentation.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/documentations/:id', () => {
    it('should soft delete documentation', async () => {
      vi.mocked(repositories.documentation.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/documentations/${mockDocumentation.id}`)
        .expect(204);

      expect(repositories.documentation.delete).toHaveBeenCalledWith(mockDocumentation.id);
    });
  });

});
