import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { responderRouter } from '../../routes/responders.js';
import type { Responder } from '../../schemas/Responder.js';
import { createResponderData } from '../../../tests-shared/factories/responderFactory.js';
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
    responder: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Responder API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockResponder: Responder = {
    id: 'test-id',
    ...createResponderData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/responders', () => {
    it('should create a new responder', async () => {
      const data = createResponderData();
      vi.mocked(repositories.responder.create).mockResolvedValue(mockResponder);

      const response = await request(app)
        .post('/api/responders')
        .send(data)
        .expect(201);

      expect(repositories.responder.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockResponder);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/responders')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.responder.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/responders', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockResponder],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.responder.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/responders')
        .expect(200);

      expect(repositories.responder.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/responders/:id', () => {
    it('should return single responder', async () => {
      vi.mocked(repositories.responder.findById).mockResolvedValue(mockResponder);

      const response = await request(app)
        .get(`/api/responders/${mockResponder.id}`)
        .expect(200);

      expect(repositories.responder.findById).toHaveBeenCalledWith(mockResponder.id);
      expect(response.body).toMatchObject(mockResponder);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.responder.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/responders/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/responders/:id', () => {
    it('should update responder', async () => {
      const updates = { contact_number: 'updated value' };
      vi.mocked(repositories.responder.update).mockResolvedValue({ ...mockResponder, ...updates });

      const response = await request(app)
        .patch(`/api/responders/${mockResponder.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.responder.update).toHaveBeenCalledWith(mockResponder.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/responders/:id', () => {
    it('should soft delete responder', async () => {
      vi.mocked(repositories.responder.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/responders/${mockResponder.id}`)
        .expect(204);

      expect(repositories.responder.delete).toHaveBeenCalledWith(mockResponder.id);
    });
  });

});
