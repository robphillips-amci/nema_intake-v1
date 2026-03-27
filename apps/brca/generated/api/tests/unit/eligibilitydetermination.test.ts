import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { eligibilitydeterminationRouter } from '../../routes/eligibilitydeterminations.js';
import type { EligibilityDetermination } from '../../schemas/EligibilityDetermination.js';
import { createEligibilityDeterminationData } from '../../../tests-shared/factories/eligibilitydeterminationFactory.js';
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
    eligibilitydetermination: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('EligibilityDetermination API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockEligibilityDetermination: EligibilityDetermination = {
    id: 'test-id',
    ...createEligibilityDeterminationData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/eligibilitydeterminations', () => {
    it('should create a new eligibilitydetermination', async () => {
      const data = createEligibilityDeterminationData();
      vi.mocked(repositories.eligibilitydetermination.create).mockResolvedValue(mockEligibilityDetermination);

      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send(data)
        .expect(201);

      expect(repositories.eligibilitydetermination.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockEligibilityDetermination);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/eligibilitydeterminations')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.eligibilitydetermination.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/eligibilitydeterminations', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockEligibilityDetermination],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.eligibilitydetermination.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/eligibilitydeterminations')
        .expect(200);

      expect(repositories.eligibilitydetermination.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/eligibilitydeterminations/:id', () => {
    it('should return single eligibilitydetermination', async () => {
      vi.mocked(repositories.eligibilitydetermination.findById).mockResolvedValue(mockEligibilityDetermination);

      const response = await request(app)
        .get(`/api/eligibilitydeterminations/${mockEligibilityDetermination.id}`)
        .expect(200);

      expect(repositories.eligibilitydetermination.findById).toHaveBeenCalledWith(mockEligibilityDetermination.id);
      expect(response.body).toMatchObject(mockEligibilityDetermination);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.eligibilitydetermination.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/eligibilitydeterminations/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/eligibilitydeterminations/:id', () => {
    it('should update eligibilitydetermination', async () => {
      const updates = { determination_number: 'updated value' };
      vi.mocked(repositories.eligibilitydetermination.update).mockResolvedValue({ ...mockEligibilityDetermination, ...updates });

      const response = await request(app)
        .patch(`/api/eligibilitydeterminations/${mockEligibilityDetermination.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.eligibilitydetermination.update).toHaveBeenCalledWith(mockEligibilityDetermination.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/eligibilitydeterminations/:id', () => {
    it('should soft delete eligibilitydetermination', async () => {
      vi.mocked(repositories.eligibilitydetermination.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/eligibilitydeterminations/${mockEligibilityDetermination.id}`)
        .expect(204);

      expect(repositories.eligibilitydetermination.delete).toHaveBeenCalledWith(mockEligibilityDetermination.id);
    });
  });

});
