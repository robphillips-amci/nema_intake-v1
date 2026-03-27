import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { locationRouter } from '../../routes/locations.js';
import type { Location } from '../../schemas/Location.js';
import { createLocationData } from '../../../tests-shared/factories/locationFactory.js';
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
    location: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Location API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockLocation: Location = {
    id: 'test-id',
    ...createLocationData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/locations', () => {
    it('should create a new location', async () => {
      const data = createLocationData();
      vi.mocked(repositories.location.create).mockResolvedValue(mockLocation);

      const response = await request(app)
        .post('/api/locations')
        .send(data)
        .expect(201);

      expect(repositories.location.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockLocation);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/locations')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.location.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/locations', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockLocation],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.location.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/locations')
        .expect(200);

      expect(repositories.location.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/locations/:id', () => {
    it('should return single location', async () => {
      vi.mocked(repositories.location.findById).mockResolvedValue(mockLocation);

      const response = await request(app)
        .get(`/api/locations/${mockLocation.id}`)
        .expect(200);

      expect(repositories.location.findById).toHaveBeenCalledWith(mockLocation.id);
      expect(response.body).toMatchObject(mockLocation);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.location.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/locations/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/locations/:id', () => {
    it('should update location', async () => {
      const updates = { name: 'updated value' };
      vi.mocked(repositories.location.update).mockResolvedValue({ ...mockLocation, ...updates });

      const response = await request(app)
        .patch(`/api/locations/${mockLocation.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.location.update).toHaveBeenCalledWith(mockLocation.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/locations/:id', () => {
    it('should soft delete location', async () => {
      vi.mocked(repositories.location.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/locations/${mockLocation.id}`)
        .expect(204);

      expect(repositories.location.delete).toHaveBeenCalledWith(mockLocation.id);
    });
  });

});
