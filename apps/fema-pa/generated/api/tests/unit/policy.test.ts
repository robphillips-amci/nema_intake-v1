import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { policyRouter } from '../../routes/policys.js';
import type { Policy } from '../../schemas/Policy.js';
import { createPolicyData } from '../../../tests-shared/factories/policyFactory.js';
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
    policy: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('Policy API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockPolicy: Policy = {
    id: 'test-id',
    ...createPolicyData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/policys', () => {
    it('should create a new policy', async () => {
      const data = createPolicyData();
      vi.mocked(repositories.policy.create).mockResolvedValue(mockPolicy);

      const response = await request(app)
        .post('/api/policys')
        .send(data)
        .expect(201);

      expect(repositories.policy.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockPolicy);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/policys')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.policy.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/policys', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockPolicy],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.policy.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/policys')
        .expect(200);

      expect(repositories.policy.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/policys/:id', () => {
    it('should return single policy', async () => {
      vi.mocked(repositories.policy.findById).mockResolvedValue(mockPolicy);

      const response = await request(app)
        .get(`/api/policys/${mockPolicy.id}`)
        .expect(200);

      expect(repositories.policy.findById).toHaveBeenCalledWith(mockPolicy.id);
      expect(response.body).toMatchObject(mockPolicy);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.policy.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/policys/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/policys/:id', () => {
    it('should update policy', async () => {
      const updates = { policy_name: 'updated value' };
      vi.mocked(repositories.policy.update).mockResolvedValue({ ...mockPolicy, ...updates });

      const response = await request(app)
        .patch(`/api/policys/${mockPolicy.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.policy.update).toHaveBeenCalledWith(mockPolicy.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/policys/:id', () => {
    it('should soft delete policy', async () => {
      vi.mocked(repositories.policy.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/policys/${mockPolicy.id}`)
        .expect(204);

      expect(repositories.policy.delete).toHaveBeenCalledWith(mockPolicy.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition policy state', async () => {
      vi.mocked(repositories.policy.transition).mockResolvedValue(mockPolicy);

      const response = await request(app)
        .post(`/api/policys/${mockPolicy.id}/transitions/start`)
        .expect(200);

      expect(repositories.policy.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockPolicy);
    });
  });
});
