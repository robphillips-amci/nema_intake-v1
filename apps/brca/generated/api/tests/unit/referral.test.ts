import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { referralRouter } from '../../routes/referrals.js';
import type { Referral } from '../../schemas/Referral.js';
import { createReferralData } from '../../../tests-shared/factories/referralFactory.js';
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
    referral: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Referral API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockReferral: Referral = {
    id: 'test-id',
    ...createReferralData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/referrals', () => {
    it('should create a new referral', async () => {
      const data = createReferralData();
      vi.mocked(repositories.referral.create).mockResolvedValue(mockReferral);

      const response = await request(app)
        .post('/api/referrals')
        .send(data)
        .expect(201);

      expect(repositories.referral.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockReferral);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/referrals')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.referral.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/referrals', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockReferral],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.referral.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/referrals')
        .expect(200);

      expect(repositories.referral.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/referrals/:id', () => {
    it('should return single referral', async () => {
      vi.mocked(repositories.referral.findById).mockResolvedValue(mockReferral);

      const response = await request(app)
        .get(`/api/referrals/${mockReferral.id}`)
        .expect(200);

      expect(repositories.referral.findById).toHaveBeenCalledWith(mockReferral.id);
      expect(response.body).toMatchObject(mockReferral);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.referral.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/referrals/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/referrals/:id', () => {
    it('should update referral', async () => {
      const updates = { referral_number: 'updated value' };
      vi.mocked(repositories.referral.update).mockResolvedValue({ ...mockReferral, ...updates });

      const response = await request(app)
        .patch(`/api/referrals/${mockReferral.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.referral.update).toHaveBeenCalledWith(mockReferral.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/referrals/:id', () => {
    it('should soft delete referral', async () => {
      vi.mocked(repositories.referral.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/referrals/${mockReferral.id}`)
        .expect(204);

      expect(repositories.referral.delete).toHaveBeenCalledWith(mockReferral.id);
    });
  });

});
