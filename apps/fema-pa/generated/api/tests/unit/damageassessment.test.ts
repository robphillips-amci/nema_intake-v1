import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { damageassessmentRouter } from '../../routes/damageassessments.js';
import type { DamageAssessment } from '../../schemas/DamageAssessment.js';
import { createDamageAssessmentData } from '../../../tests-shared/factories/damageassessmentFactory.js';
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
    damageassessment: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      assign: vi.fn(),
      unassign: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('DamageAssessment API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockDamageAssessment: DamageAssessment = {
    id: 'test-id',
    ...createDamageAssessmentData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/damageassessments', () => {
    it('should create a new damageassessment', async () => {
      const data = createDamageAssessmentData();
      vi.mocked(repositories.damageassessment.create).mockResolvedValue(mockDamageAssessment);

      const response = await request(app)
        .post('/api/damageassessments')
        .send(data)
        .expect(201);

      expect(repositories.damageassessment.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockDamageAssessment);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/damageassessments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.damageassessment.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/damageassessments', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockDamageAssessment],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.damageassessment.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/damageassessments')
        .expect(200);

      expect(repositories.damageassessment.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/damageassessments/:id', () => {
    it('should return single damageassessment', async () => {
      vi.mocked(repositories.damageassessment.findById).mockResolvedValue(mockDamageAssessment);

      const response = await request(app)
        .get(`/api/damageassessments/${mockDamageAssessment.id}`)
        .expect(200);

      expect(repositories.damageassessment.findById).toHaveBeenCalledWith(mockDamageAssessment.id);
      expect(response.body).toMatchObject(mockDamageAssessment);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.damageassessment.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/damageassessments/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/damageassessments/:id', () => {
    it('should update damageassessment', async () => {
      const updates = { disaster_number: 'updated value' };
      vi.mocked(repositories.damageassessment.update).mockResolvedValue({ ...mockDamageAssessment, ...updates });

      const response = await request(app)
        .patch(`/api/damageassessments/${mockDamageAssessment.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.damageassessment.update).toHaveBeenCalledWith(mockDamageAssessment.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/damageassessments/:id', () => {
    it('should soft delete damageassessment', async () => {
      vi.mocked(repositories.damageassessment.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/damageassessments/${mockDamageAssessment.id}`)
        .expect(204);

      expect(repositories.damageassessment.delete).toHaveBeenCalledWith(mockDamageAssessment.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition damageassessment state', async () => {
      vi.mocked(repositories.damageassessment.transition).mockResolvedValue(mockDamageAssessment);

      const response = await request(app)
        .post(`/api/damageassessments/${mockDamageAssessment.id}/transitions/start`)
        .expect(200);

      expect(repositories.damageassessment.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockDamageAssessment);
    });
  });
});
