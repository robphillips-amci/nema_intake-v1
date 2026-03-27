import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { survivorhouseholdRouter } from '../../routes/survivorhouseholds.js';
import type { SurvivorHousehold } from '../../schemas/SurvivorHousehold.js';
import { createSurvivorHouseholdData } from '../../../tests-shared/factories/survivorhouseholdFactory.js';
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
    survivorhousehold: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('SurvivorHousehold API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockSurvivorHousehold: SurvivorHousehold = {
    id: 'test-id',
    ...createSurvivorHouseholdData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/survivorhouseholds', () => {
    it('should create a new survivorhousehold', async () => {
      const data = createSurvivorHouseholdData();
      vi.mocked(repositories.survivorhousehold.create).mockResolvedValue(mockSurvivorHousehold);

      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send(data)
        .expect(201);

      expect(repositories.survivorhousehold.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockSurvivorHousehold);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/survivorhouseholds')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.survivorhousehold.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/survivorhouseholds', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockSurvivorHousehold],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.survivorhousehold.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/survivorhouseholds')
        .expect(200);

      expect(repositories.survivorhousehold.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/survivorhouseholds/:id', () => {
    it('should return single survivorhousehold', async () => {
      vi.mocked(repositories.survivorhousehold.findById).mockResolvedValue(mockSurvivorHousehold);

      const response = await request(app)
        .get(`/api/survivorhouseholds/${mockSurvivorHousehold.id}`)
        .expect(200);

      expect(repositories.survivorhousehold.findById).toHaveBeenCalledWith(mockSurvivorHousehold.id);
      expect(response.body).toMatchObject(mockSurvivorHousehold);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.survivorhousehold.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/survivorhouseholds/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/survivorhouseholds/:id', () => {
    it('should update survivorhousehold', async () => {
      const updates = { household_number: 'updated value' };
      vi.mocked(repositories.survivorhousehold.update).mockResolvedValue({ ...mockSurvivorHousehold, ...updates });

      const response = await request(app)
        .patch(`/api/survivorhouseholds/${mockSurvivorHousehold.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.survivorhousehold.update).toHaveBeenCalledWith(mockSurvivorHousehold.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/survivorhouseholds/:id', () => {
    it('should soft delete survivorhousehold', async () => {
      vi.mocked(repositories.survivorhousehold.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/survivorhouseholds/${mockSurvivorHousehold.id}`)
        .expect(204);

      expect(repositories.survivorhousehold.delete).toHaveBeenCalledWith(mockSurvivorHousehold.id);
    });
  });

});
