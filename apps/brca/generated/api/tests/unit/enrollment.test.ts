import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { enrollmentRouter } from '../../routes/enrollments.js';
import type { Enrollment } from '../../schemas/Enrollment.js';
import { createEnrollmentData } from '../../../tests-shared/factories/enrollmentFactory.js';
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
    enrollment: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Enrollment API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockEnrollment: Enrollment = {
    id: 'test-id',
    ...createEnrollmentData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/enrollments', () => {
    it('should create a new enrollment', async () => {
      const data = createEnrollmentData();
      vi.mocked(repositories.enrollment.create).mockResolvedValue(mockEnrollment);

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(201);

      expect(repositories.enrollment.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockEnrollment);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/enrollments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.enrollment.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/enrollments', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockEnrollment],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.enrollment.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/enrollments')
        .expect(200);

      expect(repositories.enrollment.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/enrollments/:id', () => {
    it('should return single enrollment', async () => {
      vi.mocked(repositories.enrollment.findById).mockResolvedValue(mockEnrollment);

      const response = await request(app)
        .get(`/api/enrollments/${mockEnrollment.id}`)
        .expect(200);

      expect(repositories.enrollment.findById).toHaveBeenCalledWith(mockEnrollment.id);
      expect(response.body).toMatchObject(mockEnrollment);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.enrollment.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/enrollments/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/enrollments/:id', () => {
    it('should update enrollment', async () => {
      const updates = { enrollment_number: 'updated value' };
      vi.mocked(repositories.enrollment.update).mockResolvedValue({ ...mockEnrollment, ...updates });

      const response = await request(app)
        .patch(`/api/enrollments/${mockEnrollment.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.enrollment.update).toHaveBeenCalledWith(mockEnrollment.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/enrollments/:id', () => {
    it('should soft delete enrollment', async () => {
      vi.mocked(repositories.enrollment.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/enrollments/${mockEnrollment.id}`)
        .expect(204);

      expect(repositories.enrollment.delete).toHaveBeenCalledWith(mockEnrollment.id);
    });
  });

});
