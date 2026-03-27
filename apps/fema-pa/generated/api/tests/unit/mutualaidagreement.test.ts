import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { mutualaidagreementRouter } from '../../routes/mutualaidagreements.js';
import type { MutualAidAgreement } from '../../schemas/MutualAidAgreement.js';
import { createMutualAidAgreementData } from '../../../tests-shared/factories/mutualaidagreementFactory.js';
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
    mutualaidagreement: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('MutualAidAgreement API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockMutualAidAgreement: MutualAidAgreement = {
    id: 'test-id',
    ...createMutualAidAgreementData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/mutualaidagreements', () => {
    it('should create a new mutualaidagreement', async () => {
      const data = createMutualAidAgreementData();
      vi.mocked(repositories.mutualaidagreement.create).mockResolvedValue(mockMutualAidAgreement);

      const response = await request(app)
        .post('/api/mutualaidagreements')
        .send(data)
        .expect(201);

      expect(repositories.mutualaidagreement.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockMutualAidAgreement);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/mutualaidagreements')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.mutualaidagreement.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/mutualaidagreements', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockMutualAidAgreement],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.mutualaidagreement.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/mutualaidagreements')
        .expect(200);

      expect(repositories.mutualaidagreement.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/mutualaidagreements/:id', () => {
    it('should return single mutualaidagreement', async () => {
      vi.mocked(repositories.mutualaidagreement.findById).mockResolvedValue(mockMutualAidAgreement);

      const response = await request(app)
        .get(`/api/mutualaidagreements/${mockMutualAidAgreement.id}`)
        .expect(200);

      expect(repositories.mutualaidagreement.findById).toHaveBeenCalledWith(mockMutualAidAgreement.id);
      expect(response.body).toMatchObject(mockMutualAidAgreement);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.mutualaidagreement.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/mutualaidagreements/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/mutualaidagreements/:id', () => {
    it('should update mutualaidagreement', async () => {
      const updates = { agreement_name: 'updated value' };
      vi.mocked(repositories.mutualaidagreement.update).mockResolvedValue({ ...mockMutualAidAgreement, ...updates });

      const response = await request(app)
        .patch(`/api/mutualaidagreements/${mockMutualAidAgreement.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.mutualaidagreement.update).toHaveBeenCalledWith(mockMutualAidAgreement.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/mutualaidagreements/:id', () => {
    it('should soft delete mutualaidagreement', async () => {
      vi.mocked(repositories.mutualaidagreement.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/mutualaidagreements/${mockMutualAidAgreement.id}`)
        .expect(204);

      expect(repositories.mutualaidagreement.delete).toHaveBeenCalledWith(mockMutualAidAgreement.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition mutualaidagreement state', async () => {
      vi.mocked(repositories.mutualaidagreement.transition).mockResolvedValue(mockMutualAidAgreement);

      const response = await request(app)
        .post(`/api/mutualaidagreements/${mockMutualAidAgreement.id}/transitions/start`)
        .expect(200);

      expect(repositories.mutualaidagreement.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockMutualAidAgreement);
    });
  });
});
