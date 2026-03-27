import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { survivorRouter } from '../../routes/survivors.js';
import type { Survivor } from '../../schemas/Survivor.js';
import { createSurvivorData } from '../../../tests-shared/factories/survivorFactory.js';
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
    survivor: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Survivor API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockSurvivor: Survivor = {
    id: 'test-id',
    ...createSurvivorData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/survivors', () => {
    it('should create a new survivor', async () => {
      const data = createSurvivorData();
      vi.mocked(repositories.survivor.create).mockResolvedValue(mockSurvivor);

      const response = await request(app)
        .post('/api/survivors')
        .send(data)
        .expect(201);

      expect(repositories.survivor.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockSurvivor);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/survivors')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.survivor.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/survivors', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockSurvivor],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.survivor.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/survivors')
        .expect(200);

      expect(repositories.survivor.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/survivors/:id', () => {
    it('should return single survivor', async () => {
      vi.mocked(repositories.survivor.findById).mockResolvedValue(mockSurvivor);

      const response = await request(app)
        .get(`/api/survivors/${mockSurvivor.id}`)
        .expect(200);

      expect(repositories.survivor.findById).toHaveBeenCalledWith(mockSurvivor.id);
      expect(response.body).toMatchObject(mockSurvivor);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.survivor.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/survivors/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/survivors/:id', () => {
    it('should update survivor', async () => {
      const updates = { first_name: 'updated value' };
      vi.mocked(repositories.survivor.update).mockResolvedValue({ ...mockSurvivor, ...updates });

      const response = await request(app)
        .patch(`/api/survivors/${mockSurvivor.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.survivor.update).toHaveBeenCalledWith(mockSurvivor.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/survivors/:id', () => {
    it('should soft delete survivor', async () => {
      vi.mocked(repositories.survivor.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/survivors/${mockSurvivor.id}`)
        .expect(204);

      expect(repositories.survivor.delete).toHaveBeenCalledWith(mockSurvivor.id);
    });
  });

});
