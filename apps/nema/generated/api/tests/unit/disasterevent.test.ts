import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { disastereventRouter } from '../../routes/disasterevents.js';
import type { DisasterEvent } from '../../schemas/DisasterEvent.js';
import { createDisasterEventData } from '../../../tests-shared/factories/disastereventFactory.js';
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
    disasterevent: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('DisasterEvent API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockDisasterEvent: DisasterEvent = {
    id: 'test-id',
    ...createDisasterEventData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/disasterevents', () => {
    it('should create a new disasterevent', async () => {
      const data = createDisasterEventData();
      vi.mocked(repositories.disasterevent.create).mockResolvedValue(mockDisasterEvent);

      const response = await request(app)
        .post('/api/disasterevents')
        .send(data)
        .expect(201);

      expect(repositories.disasterevent.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockDisasterEvent);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/disasterevents')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.disasterevent.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/disasterevents', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockDisasterEvent],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.disasterevent.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/disasterevents')
        .expect(200);

      expect(repositories.disasterevent.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/disasterevents/:id', () => {
    it('should return single disasterevent', async () => {
      vi.mocked(repositories.disasterevent.findById).mockResolvedValue(mockDisasterEvent);

      const response = await request(app)
        .get(`/api/disasterevents/${mockDisasterEvent.id}`)
        .expect(200);

      expect(repositories.disasterevent.findById).toHaveBeenCalledWith(mockDisasterEvent.id);
      expect(response.body).toMatchObject(mockDisasterEvent);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.disasterevent.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/disasterevents/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/disasterevents/:id', () => {
    it('should update disasterevent', async () => {
      const updates = { disaster_number: 'updated value' };
      vi.mocked(repositories.disasterevent.update).mockResolvedValue({ ...mockDisasterEvent, ...updates });

      const response = await request(app)
        .patch(`/api/disasterevents/${mockDisasterEvent.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.disasterevent.update).toHaveBeenCalledWith(mockDisasterEvent.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/disasterevents/:id', () => {
    it('should soft delete disasterevent', async () => {
      vi.mocked(repositories.disasterevent.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/disasterevents/${mockDisasterEvent.id}`)
        .expect(204);

      expect(repositories.disasterevent.delete).toHaveBeenCalledWith(mockDisasterEvent.id);
    });
  });

});
