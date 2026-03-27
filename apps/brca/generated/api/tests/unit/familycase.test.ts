import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { familycaseRouter } from '../../routes/familycases.js';
import type { FamilyCase } from '../../schemas/FamilyCase.js';
import { createFamilyCaseData } from '../../../tests-shared/factories/familycaseFactory.js';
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
    familycase: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('FamilyCase API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockFamilyCase: FamilyCase = {
    id: 'test-id',
    ...createFamilyCaseData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/familycases', () => {
    it('should create a new familycase', async () => {
      const data = createFamilyCaseData();
      vi.mocked(repositories.familycase.create).mockResolvedValue(mockFamilyCase);

      const response = await request(app)
        .post('/api/familycases')
        .send(data)
        .expect(201);

      expect(repositories.familycase.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockFamilyCase);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/familycases')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.familycase.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/familycases', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockFamilyCase],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.familycase.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/familycases')
        .expect(200);

      expect(repositories.familycase.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/familycases/:id', () => {
    it('should return single familycase', async () => {
      vi.mocked(repositories.familycase.findById).mockResolvedValue(mockFamilyCase);

      const response = await request(app)
        .get(`/api/familycases/${mockFamilyCase.id}`)
        .expect(200);

      expect(repositories.familycase.findById).toHaveBeenCalledWith(mockFamilyCase.id);
      expect(response.body).toMatchObject(mockFamilyCase);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.familycase.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/familycases/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/familycases/:id', () => {
    it('should update familycase', async () => {
      const updates = { case_number: 'updated value' };
      vi.mocked(repositories.familycase.update).mockResolvedValue({ ...mockFamilyCase, ...updates });

      const response = await request(app)
        .patch(`/api/familycases/${mockFamilyCase.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.familycase.update).toHaveBeenCalledWith(mockFamilyCase.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/familycases/:id', () => {
    it('should soft delete familycase', async () => {
      vi.mocked(repositories.familycase.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/familycases/${mockFamilyCase.id}`)
        .expect(204);

      expect(repositories.familycase.delete).toHaveBeenCalledWith(mockFamilyCase.id);
    });
  });

});
