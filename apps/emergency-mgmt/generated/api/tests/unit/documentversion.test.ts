import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { documentversionRouter } from '../../routes/documentversions.js';
import type { DocumentVersion } from '../../schemas/DocumentVersion.js';
import { createDocumentVersionData } from '../../../tests-shared/factories/documentversionFactory.js';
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
    documentversion: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('DocumentVersion API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockDocumentVersion: DocumentVersion = {
    id: 'test-id',
    ...createDocumentVersionData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/documentversions', () => {
    it('should create a new documentversion', async () => {
      const data = createDocumentVersionData();
      vi.mocked(repositories.documentversion.create).mockResolvedValue(mockDocumentVersion);

      const response = await request(app)
        .post('/api/documentversions')
        .send(data)
        .expect(201);

      expect(repositories.documentversion.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockDocumentVersion);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/documentversions')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.documentversion.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/documentversions', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockDocumentVersion],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.documentversion.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/documentversions')
        .expect(200);

      expect(repositories.documentversion.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/documentversions/:id', () => {
    it('should return single documentversion', async () => {
      vi.mocked(repositories.documentversion.findById).mockResolvedValue(mockDocumentVersion);

      const response = await request(app)
        .get(`/api/documentversions/${mockDocumentVersion.id}`)
        .expect(200);

      expect(repositories.documentversion.findById).toHaveBeenCalledWith(mockDocumentVersion.id);
      expect(response.body).toMatchObject(mockDocumentVersion);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.documentversion.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/documentversions/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/documentversions/:id', () => {
    it('should update documentversion', async () => {
      const updates = { content: 'updated value' };
      vi.mocked(repositories.documentversion.update).mockResolvedValue({ ...mockDocumentVersion, ...updates });

      const response = await request(app)
        .patch(`/api/documentversions/${mockDocumentVersion.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.documentversion.update).toHaveBeenCalledWith(mockDocumentVersion.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/documentversions/:id', () => {
    it('should soft delete documentversion', async () => {
      vi.mocked(repositories.documentversion.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/documentversions/${mockDocumentVersion.id}`)
        .expect(204);

      expect(repositories.documentversion.delete).toHaveBeenCalledWith(mockDocumentVersion.id);
    });
  });

});
