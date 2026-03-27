import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { disasterprogramRouter } from '../../routes/disasterprograms.js';
import type { DisasterProgram } from '../../schemas/DisasterProgram.js';
import { createDisasterProgramData } from '../../../tests-shared/factories/disasterprogramFactory.js';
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
    disasterprogram: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('DisasterProgram API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockDisasterProgram: DisasterProgram = {
    id: 'test-id',
    ...createDisasterProgramData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/disasterprograms', () => {
    it('should create a new disasterprogram', async () => {
      const data = createDisasterProgramData();
      vi.mocked(repositories.disasterprogram.create).mockResolvedValue(mockDisasterProgram);

      const response = await request(app)
        .post('/api/disasterprograms')
        .send(data)
        .expect(201);

      expect(repositories.disasterprogram.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockDisasterProgram);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/disasterprograms')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.disasterprogram.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/disasterprograms', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockDisasterProgram],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.disasterprogram.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/disasterprograms')
        .expect(200);

      expect(repositories.disasterprogram.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/disasterprograms/:id', () => {
    it('should return single disasterprogram', async () => {
      vi.mocked(repositories.disasterprogram.findById).mockResolvedValue(mockDisasterProgram);

      const response = await request(app)
        .get(`/api/disasterprograms/${mockDisasterProgram.id}`)
        .expect(200);

      expect(repositories.disasterprogram.findById).toHaveBeenCalledWith(mockDisasterProgram.id);
      expect(response.body).toMatchObject(mockDisasterProgram);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.disasterprogram.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/disasterprograms/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/disasterprograms/:id', () => {
    it('should update disasterprogram', async () => {
      const updates = { custom_instructions: 'updated value' };
      vi.mocked(repositories.disasterprogram.update).mockResolvedValue({ ...mockDisasterProgram, ...updates });

      const response = await request(app)
        .patch(`/api/disasterprograms/${mockDisasterProgram.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.disasterprogram.update).toHaveBeenCalledWith(mockDisasterProgram.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/disasterprograms/:id', () => {
    it('should soft delete disasterprogram', async () => {
      vi.mocked(repositories.disasterprogram.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/disasterprograms/${mockDisasterProgram.id}`)
        .expect(204);

      expect(repositories.disasterprogram.delete).toHaveBeenCalledWith(mockDisasterProgram.id);
    });
  });

});
