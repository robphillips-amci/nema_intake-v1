import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { facilityRouter } from '../../routes/facilitys.js';
import type { Facility } from '../../schemas/Facility.js';
import { createFacilityData } from '../../../tests-shared/factories/facilityFactory.js';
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
    facility: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('Facility API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockFacility: Facility = {
    id: 'test-id',
    ...createFacilityData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/facilitys', () => {
    it('should create a new facility', async () => {
      const data = createFacilityData();
      vi.mocked(repositories.facility.create).mockResolvedValue(mockFacility);

      const response = await request(app)
        .post('/api/facilitys')
        .send(data)
        .expect(201);

      expect(repositories.facility.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockFacility);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/facilitys')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.facility.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/facilitys', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockFacility],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.facility.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/facilitys')
        .expect(200);

      expect(repositories.facility.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/facilitys/:id', () => {
    it('should return single facility', async () => {
      vi.mocked(repositories.facility.findById).mockResolvedValue(mockFacility);

      const response = await request(app)
        .get(`/api/facilitys/${mockFacility.id}`)
        .expect(200);

      expect(repositories.facility.findById).toHaveBeenCalledWith(mockFacility.id);
      expect(response.body).toMatchObject(mockFacility);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.facility.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/facilitys/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/facilitys/:id', () => {
    it('should update facility', async () => {
      const updates = { facility_name: 'updated value' };
      vi.mocked(repositories.facility.update).mockResolvedValue({ ...mockFacility, ...updates });

      const response = await request(app)
        .patch(`/api/facilitys/${mockFacility.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.facility.update).toHaveBeenCalledWith(mockFacility.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/facilitys/:id', () => {
    it('should soft delete facility', async () => {
      vi.mocked(repositories.facility.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/facilitys/${mockFacility.id}`)
        .expect(204);

      expect(repositories.facility.delete).toHaveBeenCalledWith(mockFacility.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition facility state', async () => {
      vi.mocked(repositories.facility.transition).mockResolvedValue(mockFacility);

      const response = await request(app)
        .post(`/api/facilitys/${mockFacility.id}/transitions/start`)
        .expect(200);

      expect(repositories.facility.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockFacility);
    });
  });
});
