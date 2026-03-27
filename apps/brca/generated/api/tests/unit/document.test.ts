import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { documentRouter } from '../../routes/documents.js';
import type { Document } from '../../schemas/Document.js';
import { createDocumentData } from '../../../tests-shared/factories/documentFactory.js';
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
    document: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Document API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockDocument: Document = {
    id: 'test-id',
    ...createDocumentData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/documents', () => {
    it('should create a new document', async () => {
      const data = createDocumentData();
      vi.mocked(repositories.document.create).mockResolvedValue(mockDocument);

      const response = await request(app)
        .post('/api/documents')
        .send(data)
        .expect(201);

      expect(repositories.document.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockDocument);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/documents')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.document.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/documents', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockDocument],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.document.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/documents')
        .expect(200);

      expect(repositories.document.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/documents/:id', () => {
    it('should return single document', async () => {
      vi.mocked(repositories.document.findById).mockResolvedValue(mockDocument);

      const response = await request(app)
        .get(`/api/documents/${mockDocument.id}`)
        .expect(200);

      expect(repositories.document.findById).toHaveBeenCalledWith(mockDocument.id);
      expect(response.body).toMatchObject(mockDocument);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.document.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/documents/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/documents/:id', () => {
    it('should update document', async () => {
      const updates = { document_number: 'updated value' };
      vi.mocked(repositories.document.update).mockResolvedValue({ ...mockDocument, ...updates });

      const response = await request(app)
        .patch(`/api/documents/${mockDocument.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.document.update).toHaveBeenCalledWith(mockDocument.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/documents/:id', () => {
    it('should soft delete document', async () => {
      vi.mocked(repositories.document.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/documents/${mockDocument.id}`)
        .expect(204);

      expect(repositories.document.delete).toHaveBeenCalledWith(mockDocument.id);
    });
  });

});
