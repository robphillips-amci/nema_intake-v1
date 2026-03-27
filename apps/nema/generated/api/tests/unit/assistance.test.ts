import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { assistanceRouter } from '../../routes/assistances.js';
import type { Assistance } from '../../schemas/Assistance.js';
import { createAssistanceData } from '../../../tests-shared/factories/assistanceFactory.js';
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
    assistance: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Assistance API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockAssistance: Assistance = {
    id: 'test-id',
    ...createAssistanceData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/assistances', () => {
    it('should create a new assistance', async () => {
      const data = createAssistanceData();
      vi.mocked(repositories.assistance.create).mockResolvedValue(mockAssistance);

      const response = await request(app)
        .post('/api/assistances')
        .send(data)
        .expect(201);

      expect(repositories.assistance.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockAssistance);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/assistances')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.assistance.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/assistances', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockAssistance],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.assistance.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/assistances')
        .expect(200);

      expect(repositories.assistance.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/assistances/:id', () => {
    it('should return single assistance', async () => {
      vi.mocked(repositories.assistance.findById).mockResolvedValue(mockAssistance);

      const response = await request(app)
        .get(`/api/assistances/${mockAssistance.id}`)
        .expect(200);

      expect(repositories.assistance.findById).toHaveBeenCalledWith(mockAssistance.id);
      expect(response.body).toMatchObject(mockAssistance);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.assistance.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/assistances/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/assistances/:id', () => {
    it('should update assistance', async () => {
      const updates = { assistance_number: 'updated value' };
      vi.mocked(repositories.assistance.update).mockResolvedValue({ ...mockAssistance, ...updates });

      const response = await request(app)
        .patch(`/api/assistances/${mockAssistance.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.assistance.update).toHaveBeenCalledWith(mockAssistance.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/assistances/:id', () => {
    it('should soft delete assistance', async () => {
      vi.mocked(repositories.assistance.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/assistances/${mockAssistance.id}`)
        .expect(204);

      expect(repositories.assistance.delete).toHaveBeenCalledWith(mockAssistance.id);
    });
  });

});
