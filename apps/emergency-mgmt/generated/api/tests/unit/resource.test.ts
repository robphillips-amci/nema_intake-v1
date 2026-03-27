import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { resourceRouter } from '../../routes/resources.js';
import type { Resource } from '../../schemas/Resource.js';
import { createResourceData } from '../../../tests-shared/factories/resourceFactory.js';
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
    resource: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      assign: vi.fn(),
      unassign: vi.fn()
    }
  }
}));

describe('Resource API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockResource: Resource = {
    id: 'test-id',
    ...createResourceData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/resources', () => {
    it('should create a new resource', async () => {
      const data = createResourceData();
      vi.mocked(repositories.resource.create).mockResolvedValue(mockResource);

      const response = await request(app)
        .post('/api/resources')
        .send(data)
        .expect(201);

      expect(repositories.resource.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockResource);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/resources')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.resource.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/resources', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockResource],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.resource.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/resources')
        .expect(200);

      expect(repositories.resource.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/resources/:id', () => {
    it('should return single resource', async () => {
      vi.mocked(repositories.resource.findById).mockResolvedValue(mockResource);

      const response = await request(app)
        .get(`/api/resources/${mockResource.id}`)
        .expect(200);

      expect(repositories.resource.findById).toHaveBeenCalledWith(mockResource.id);
      expect(response.body).toMatchObject(mockResource);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.resource.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/resources/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/resources/:id', () => {
    it('should update resource', async () => {
      const updates = { name: 'updated value' };
      vi.mocked(repositories.resource.update).mockResolvedValue({ ...mockResource, ...updates });

      const response = await request(app)
        .patch(`/api/resources/${mockResource.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.resource.update).toHaveBeenCalledWith(mockResource.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/resources/:id', () => {
    it('should soft delete resource', async () => {
      vi.mocked(repositories.resource.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/resources/${mockResource.id}`)
        .expect(204);

      expect(repositories.resource.delete).toHaveBeenCalledWith(mockResource.id);
    });
  });

});
