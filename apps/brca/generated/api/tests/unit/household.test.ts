import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { householdRouter } from '../../routes/households.js';
import type { Household } from '../../schemas/Household.js';
import { createHouseholdData } from '../../../tests-shared/factories/householdFactory.js';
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
    household: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Household API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockHousehold: Household = {
    id: 'test-id',
    ...createHouseholdData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/households', () => {
    it('should create a new household', async () => {
      const data = createHouseholdData();
      vi.mocked(repositories.household.create).mockResolvedValue(mockHousehold);

      const response = await request(app)
        .post('/api/households')
        .send(data)
        .expect(201);

      expect(repositories.household.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockHousehold);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/households')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.household.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/households', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockHousehold],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.household.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/households')
        .expect(200);

      expect(repositories.household.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/households/:id', () => {
    it('should return single household', async () => {
      vi.mocked(repositories.household.findById).mockResolvedValue(mockHousehold);

      const response = await request(app)
        .get(`/api/households/${mockHousehold.id}`)
        .expect(200);

      expect(repositories.household.findById).toHaveBeenCalledWith(mockHousehold.id);
      expect(response.body).toMatchObject(mockHousehold);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.household.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/households/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/households/:id', () => {
    it('should update household', async () => {
      const updates = { household_number: 'updated value' };
      vi.mocked(repositories.household.update).mockResolvedValue({ ...mockHousehold, ...updates });

      const response = await request(app)
        .patch(`/api/households/${mockHousehold.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.household.update).toHaveBeenCalledWith(mockHousehold.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/households/:id', () => {
    it('should soft delete household', async () => {
      vi.mocked(repositories.household.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/households/${mockHousehold.id}`)
        .expect(204);

      expect(repositories.household.delete).toHaveBeenCalledWith(mockHousehold.id);
    });
  });

});
