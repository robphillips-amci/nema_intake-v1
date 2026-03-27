import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { projectworksheetRouter } from '../../routes/projectworksheets.js';
import type { ProjectWorksheet } from '../../schemas/ProjectWorksheet.js';
import { createProjectWorksheetData } from '../../../tests-shared/factories/projectworksheetFactory.js';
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
    projectworksheet: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      assign: vi.fn(),
      unassign: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('ProjectWorksheet API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockProjectWorksheet: ProjectWorksheet = {
    id: 'test-id',
    ...createProjectWorksheetData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/projectworksheets', () => {
    it('should create a new projectworksheet', async () => {
      const data = createProjectWorksheetData();
      vi.mocked(repositories.projectworksheet.create).mockResolvedValue(mockProjectWorksheet);

      const response = await request(app)
        .post('/api/projectworksheets')
        .send(data)
        .expect(201);

      expect(repositories.projectworksheet.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockProjectWorksheet);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/projectworksheets')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.projectworksheet.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/projectworksheets', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockProjectWorksheet],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.projectworksheet.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/projectworksheets')
        .expect(200);

      expect(repositories.projectworksheet.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/projectworksheets/:id', () => {
    it('should return single projectworksheet', async () => {
      vi.mocked(repositories.projectworksheet.findById).mockResolvedValue(mockProjectWorksheet);

      const response = await request(app)
        .get(`/api/projectworksheets/${mockProjectWorksheet.id}`)
        .expect(200);

      expect(repositories.projectworksheet.findById).toHaveBeenCalledWith(mockProjectWorksheet.id);
      expect(response.body).toMatchObject(mockProjectWorksheet);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.projectworksheet.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/projectworksheets/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/projectworksheets/:id', () => {
    it('should update projectworksheet', async () => {
      const updates = { pw_number: 'updated value' };
      vi.mocked(repositories.projectworksheet.update).mockResolvedValue({ ...mockProjectWorksheet, ...updates });

      const response = await request(app)
        .patch(`/api/projectworksheets/${mockProjectWorksheet.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.projectworksheet.update).toHaveBeenCalledWith(mockProjectWorksheet.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/projectworksheets/:id', () => {
    it('should soft delete projectworksheet', async () => {
      vi.mocked(repositories.projectworksheet.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/projectworksheets/${mockProjectWorksheet.id}`)
        .expect(204);

      expect(repositories.projectworksheet.delete).toHaveBeenCalledWith(mockProjectWorksheet.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition projectworksheet state', async () => {
      vi.mocked(repositories.projectworksheet.transition).mockResolvedValue(mockProjectWorksheet);

      const response = await request(app)
        .post(`/api/projectworksheets/${mockProjectWorksheet.id}/transitions/start`)
        .expect(200);

      expect(repositories.projectworksheet.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockProjectWorksheet);
    });
  });
});
