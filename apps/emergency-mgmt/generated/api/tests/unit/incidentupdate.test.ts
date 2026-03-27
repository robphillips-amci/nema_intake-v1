import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { incidentupdateRouter } from '../../routes/incidentupdates.js';
import type { IncidentUpdate } from '../../schemas/IncidentUpdate.js';
import { createIncidentUpdateData } from '../../../tests-shared/factories/incidentupdateFactory.js';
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
    incidentupdate: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('IncidentUpdate API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockIncidentUpdate: IncidentUpdate = {
    id: 'test-id',
    ...createIncidentUpdateData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/incidentupdates', () => {
    it('should create a new incidentupdate', async () => {
      const data = createIncidentUpdateData();
      vi.mocked(repositories.incidentupdate.create).mockResolvedValue(mockIncidentUpdate);

      const response = await request(app)
        .post('/api/incidentupdates')
        .send(data)
        .expect(201);

      expect(repositories.incidentupdate.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockIncidentUpdate);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/incidentupdates')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.incidentupdate.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/incidentupdates', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockIncidentUpdate],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.incidentupdate.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/incidentupdates')
        .expect(200);

      expect(repositories.incidentupdate.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/incidentupdates/:id', () => {
    it('should return single incidentupdate', async () => {
      vi.mocked(repositories.incidentupdate.findById).mockResolvedValue(mockIncidentUpdate);

      const response = await request(app)
        .get(`/api/incidentupdates/${mockIncidentUpdate.id}`)
        .expect(200);

      expect(repositories.incidentupdate.findById).toHaveBeenCalledWith(mockIncidentUpdate.id);
      expect(response.body).toMatchObject(mockIncidentUpdate);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.incidentupdate.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/incidentupdates/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/incidentupdates/:id', () => {
    it('should update incidentupdate', async () => {
      const updates = { update_text: 'updated value' };
      vi.mocked(repositories.incidentupdate.update).mockResolvedValue({ ...mockIncidentUpdate, ...updates });

      const response = await request(app)
        .patch(`/api/incidentupdates/${mockIncidentUpdate.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.incidentupdate.update).toHaveBeenCalledWith(mockIncidentUpdate.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/incidentupdates/:id', () => {
    it('should soft delete incidentupdate', async () => {
      vi.mocked(repositories.incidentupdate.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/incidentupdates/${mockIncidentUpdate.id}`)
        .expect(204);

      expect(repositories.incidentupdate.delete).toHaveBeenCalledWith(mockIncidentUpdate.id);
    });
  });

});
