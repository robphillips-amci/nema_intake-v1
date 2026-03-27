import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { eligibilityruleRouter } from '../../routes/eligibilityrules.js';
import type { EligibilityRule } from '../../schemas/EligibilityRule.js';
import { createEligibilityRuleData } from '../../../tests-shared/factories/eligibilityruleFactory.js';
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
    eligibilityrule: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('EligibilityRule API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockEligibilityRule: EligibilityRule = {
    id: 'test-id',
    ...createEligibilityRuleData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/eligibilityrules', () => {
    it('should create a new eligibilityrule', async () => {
      const data = createEligibilityRuleData();
      vi.mocked(repositories.eligibilityrule.create).mockResolvedValue(mockEligibilityRule);

      const response = await request(app)
        .post('/api/eligibilityrules')
        .send(data)
        .expect(201);

      expect(repositories.eligibilityrule.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockEligibilityRule);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/eligibilityrules')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.eligibilityrule.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/eligibilityrules', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockEligibilityRule],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.eligibilityrule.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/eligibilityrules')
        .expect(200);

      expect(repositories.eligibilityrule.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/eligibilityrules/:id', () => {
    it('should return single eligibilityrule', async () => {
      vi.mocked(repositories.eligibilityrule.findById).mockResolvedValue(mockEligibilityRule);

      const response = await request(app)
        .get(`/api/eligibilityrules/${mockEligibilityRule.id}`)
        .expect(200);

      expect(repositories.eligibilityrule.findById).toHaveBeenCalledWith(mockEligibilityRule.id);
      expect(response.body).toMatchObject(mockEligibilityRule);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.eligibilityrule.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/eligibilityrules/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/eligibilityrules/:id', () => {
    it('should update eligibilityrule', async () => {
      const updates = { rule_code: 'updated value' };
      vi.mocked(repositories.eligibilityrule.update).mockResolvedValue({ ...mockEligibilityRule, ...updates });

      const response = await request(app)
        .patch(`/api/eligibilityrules/${mockEligibilityRule.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.eligibilityrule.update).toHaveBeenCalledWith(mockEligibilityRule.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/eligibilityrules/:id', () => {
    it('should soft delete eligibilityrule', async () => {
      vi.mocked(repositories.eligibilityrule.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/eligibilityrules/${mockEligibilityRule.id}`)
        .expect(204);

      expect(repositories.eligibilityrule.delete).toHaveBeenCalledWith(mockEligibilityRule.id);
    });
  });

});
