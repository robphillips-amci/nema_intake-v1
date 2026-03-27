import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { incidentRouter } from '../../routes/incidents.js';
import type { Incident } from '../../schemas/Incident.js';
import { createIncidentData } from '../../../tests-shared/factories/incidentFactory.js';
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
    incident: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      assign: vi.fn(),
      unassign: vi.fn()
    }
  }
}));

describe('Incident API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockIncident: Incident = {
    id: 'test-id',
    ...createIncidentData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/incidents', () => {
    it('should create a new incident', async () => {
      const data = createIncidentData();
      vi.mocked(repositories.incident.create).mockResolvedValue(mockIncident);

      const response = await request(app)
        .post('/api/incidents')
        .send(data)
        .expect(201);

      expect(repositories.incident.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockIncident);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/incidents')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.incident.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/incidents', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockIncident],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.incident.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/incidents')
        .expect(200);

      expect(repositories.incident.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/incidents/:id', () => {
    it('should return single incident', async () => {
      vi.mocked(repositories.incident.findById).mockResolvedValue(mockIncident);

      const response = await request(app)
        .get(`/api/incidents/${mockIncident.id}`)
        .expect(200);

      expect(repositories.incident.findById).toHaveBeenCalledWith(mockIncident.id);
      expect(response.body).toMatchObject(mockIncident);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.incident.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/incidents/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/incidents/:id', () => {
    it('should update incident', async () => {
      const updates = { title: 'updated value' };
      vi.mocked(repositories.incident.update).mockResolvedValue({ ...mockIncident, ...updates });

      const response = await request(app)
        .patch(`/api/incidents/${mockIncident.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.incident.update).toHaveBeenCalledWith(mockIncident.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/incidents/:id', () => {
    it('should soft delete incident', async () => {
      vi.mocked(repositories.incident.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/incidents/${mockIncident.id}`)
        .expect(204);

      expect(repositories.incident.delete).toHaveBeenCalledWith(mockIncident.id);
    });
  });

});
