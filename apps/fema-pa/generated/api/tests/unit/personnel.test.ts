import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { personnelRouter } from '../../routes/personnels.js';
import type { Personnel } from '../../schemas/Personnel.js';
import { createPersonnelData } from '../../../tests-shared/factories/personnelFactory.js';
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
    personnel: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('Personnel API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockPersonnel: Personnel = {
    id: 'test-id',
    ...createPersonnelData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/personnels', () => {
    it('should create a new personnel', async () => {
      const data = createPersonnelData();
      vi.mocked(repositories.personnel.create).mockResolvedValue(mockPersonnel);

      const response = await request(app)
        .post('/api/personnels')
        .send(data)
        .expect(201);

      expect(repositories.personnel.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockPersonnel);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/personnels')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.personnel.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/personnels', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockPersonnel],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.personnel.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/personnels')
        .expect(200);

      expect(repositories.personnel.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/personnels/:id', () => {
    it('should return single personnel', async () => {
      vi.mocked(repositories.personnel.findById).mockResolvedValue(mockPersonnel);

      const response = await request(app)
        .get(`/api/personnels/${mockPersonnel.id}`)
        .expect(200);

      expect(repositories.personnel.findById).toHaveBeenCalledWith(mockPersonnel.id);
      expect(response.body).toMatchObject(mockPersonnel);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.personnel.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/personnels/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/personnels/:id', () => {
    it('should update personnel', async () => {
      const updates = { full_name: 'updated value' };
      vi.mocked(repositories.personnel.update).mockResolvedValue({ ...mockPersonnel, ...updates });

      const response = await request(app)
        .patch(`/api/personnels/${mockPersonnel.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.personnel.update).toHaveBeenCalledWith(mockPersonnel.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/personnels/:id', () => {
    it('should soft delete personnel', async () => {
      vi.mocked(repositories.personnel.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/personnels/${mockPersonnel.id}`)
        .expect(204);

      expect(repositories.personnel.delete).toHaveBeenCalledWith(mockPersonnel.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition personnel state', async () => {
      vi.mocked(repositories.personnel.transition).mockResolvedValue(mockPersonnel);

      const response = await request(app)
        .post(`/api/personnels/${mockPersonnel.id}/transitions/start`)
        .expect(200);

      expect(repositories.personnel.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockPersonnel);
    });
  });
});
