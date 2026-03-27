import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { specialconsiderationRouter } from '../../routes/specialconsiderations.js';
import type { SpecialConsideration } from '../../schemas/SpecialConsideration.js';
import { createSpecialConsiderationData } from '../../../tests-shared/factories/specialconsiderationFactory.js';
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
    specialconsideration: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('SpecialConsideration API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockSpecialConsideration: SpecialConsideration = {
    id: 'test-id',
    ...createSpecialConsiderationData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/specialconsiderations', () => {
    it('should create a new specialconsideration', async () => {
      const data = createSpecialConsiderationData();
      vi.mocked(repositories.specialconsideration.create).mockResolvedValue(mockSpecialConsideration);

      const response = await request(app)
        .post('/api/specialconsiderations')
        .send(data)
        .expect(201);

      expect(repositories.specialconsideration.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockSpecialConsideration);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/specialconsiderations')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.specialconsideration.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/specialconsiderations', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockSpecialConsideration],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.specialconsideration.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/specialconsiderations')
        .expect(200);

      expect(repositories.specialconsideration.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/specialconsiderations/:id', () => {
    it('should return single specialconsideration', async () => {
      vi.mocked(repositories.specialconsideration.findById).mockResolvedValue(mockSpecialConsideration);

      const response = await request(app)
        .get(`/api/specialconsiderations/${mockSpecialConsideration.id}`)
        .expect(200);

      expect(repositories.specialconsideration.findById).toHaveBeenCalledWith(mockSpecialConsideration.id);
      expect(response.body).toMatchObject(mockSpecialConsideration);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.specialconsideration.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/specialconsiderations/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/specialconsiderations/:id', () => {
    it('should update specialconsideration', async () => {
      const updates = { description: 'updated value' };
      vi.mocked(repositories.specialconsideration.update).mockResolvedValue({ ...mockSpecialConsideration, ...updates });

      const response = await request(app)
        .patch(`/api/specialconsiderations/${mockSpecialConsideration.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.specialconsideration.update).toHaveBeenCalledWith(mockSpecialConsideration.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/specialconsiderations/:id', () => {
    it('should soft delete specialconsideration', async () => {
      vi.mocked(repositories.specialconsideration.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/specialconsiderations/${mockSpecialConsideration.id}`)
        .expect(204);

      expect(repositories.specialconsideration.delete).toHaveBeenCalledWith(mockSpecialConsideration.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition specialconsideration state', async () => {
      vi.mocked(repositories.specialconsideration.transition).mockResolvedValue(mockSpecialConsideration);

      const response = await request(app)
        .post(`/api/specialconsiderations/${mockSpecialConsideration.id}/transitions/start`)
        .expect(200);

      expect(repositories.specialconsideration.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockSpecialConsideration);
    });
  });
});
