import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { serviceRouter } from '../../routes/services.js';
import type { Service } from '../../schemas/Service.js';
import { createServiceData } from '../../../tests-shared/factories/serviceFactory.js';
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
    service: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Service API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockService: Service = {
    id: 'test-id',
    ...createServiceData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/services', () => {
    it('should create a new service', async () => {
      const data = createServiceData();
      vi.mocked(repositories.service.create).mockResolvedValue(mockService);

      const response = await request(app)
        .post('/api/services')
        .send(data)
        .expect(201);

      expect(repositories.service.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockService);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/services')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.service.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/services', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockService],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.service.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/services')
        .expect(200);

      expect(repositories.service.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/services/:id', () => {
    it('should return single service', async () => {
      vi.mocked(repositories.service.findById).mockResolvedValue(mockService);

      const response = await request(app)
        .get(`/api/services/${mockService.id}`)
        .expect(200);

      expect(repositories.service.findById).toHaveBeenCalledWith(mockService.id);
      expect(response.body).toMatchObject(mockService);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.service.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/services/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/services/:id', () => {
    it('should update service', async () => {
      const updates = { service_number: 'updated value' };
      vi.mocked(repositories.service.update).mockResolvedValue({ ...mockService, ...updates });

      const response = await request(app)
        .patch(`/api/services/${mockService.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.service.update).toHaveBeenCalledWith(mockService.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/services/:id', () => {
    it('should soft delete service', async () => {
      vi.mocked(repositories.service.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/services/${mockService.id}`)
        .expect(204);

      expect(repositories.service.delete).toHaveBeenCalledWith(mockService.id);
    });
  });

});
