import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { programRouter } from '../../routes/programs.js';
import type { Program } from '../../schemas/Program.js';
import { createProgramData } from '../../../tests-shared/factories/programFactory.js';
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
    program: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Program API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockProgram: Program = {
    id: 'test-id',
    ...createProgramData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/programs', () => {
    it('should create a new program', async () => {
      const data = createProgramData();
      vi.mocked(repositories.program.create).mockResolvedValue(mockProgram);

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(201);

      expect(repositories.program.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockProgram);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/programs')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.program.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/programs', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockProgram],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.program.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/programs')
        .expect(200);

      expect(repositories.program.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/programs/:id', () => {
    it('should return single program', async () => {
      vi.mocked(repositories.program.findById).mockResolvedValue(mockProgram);

      const response = await request(app)
        .get(`/api/programs/${mockProgram.id}`)
        .expect(200);

      expect(repositories.program.findById).toHaveBeenCalledWith(mockProgram.id);
      expect(response.body).toMatchObject(mockProgram);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.program.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/programs/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/programs/:id', () => {
    it('should update program', async () => {
      const updates = { program_code: 'updated value' };
      vi.mocked(repositories.program.update).mockResolvedValue({ ...mockProgram, ...updates });

      const response = await request(app)
        .patch(`/api/programs/${mockProgram.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.program.update).toHaveBeenCalledWith(mockProgram.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/programs/:id', () => {
    it('should soft delete program', async () => {
      vi.mocked(repositories.program.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/programs/${mockProgram.id}`)
        .expect(204);

      expect(repositories.program.delete).toHaveBeenCalledWith(mockProgram.id);
    });
  });

});
