import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { childcareenrollmentRouter } from '../../routes/childcareenrollments.js';
import type { ChildcareEnrollment } from '../../schemas/ChildcareEnrollment.js';
import { createChildcareEnrollmentData } from '../../../tests-shared/factories/childcareenrollmentFactory.js';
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
    childcareenrollment: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('ChildcareEnrollment API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockChildcareEnrollment: ChildcareEnrollment = {
    id: 'test-id',
    ...createChildcareEnrollmentData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/childcareenrollments', () => {
    it('should create a new childcareenrollment', async () => {
      const data = createChildcareEnrollmentData();
      vi.mocked(repositories.childcareenrollment.create).mockResolvedValue(mockChildcareEnrollment);

      const response = await request(app)
        .post('/api/childcareenrollments')
        .send(data)
        .expect(201);

      expect(repositories.childcareenrollment.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockChildcareEnrollment);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/childcareenrollments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.childcareenrollment.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/childcareenrollments', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockChildcareEnrollment],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.childcareenrollment.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/childcareenrollments')
        .expect(200);

      expect(repositories.childcareenrollment.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/childcareenrollments/:id', () => {
    it('should return single childcareenrollment', async () => {
      vi.mocked(repositories.childcareenrollment.findById).mockResolvedValue(mockChildcareEnrollment);

      const response = await request(app)
        .get(`/api/childcareenrollments/${mockChildcareEnrollment.id}`)
        .expect(200);

      expect(repositories.childcareenrollment.findById).toHaveBeenCalledWith(mockChildcareEnrollment.id);
      expect(response.body).toMatchObject(mockChildcareEnrollment);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.childcareenrollment.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/childcareenrollments/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/childcareenrollments/:id', () => {
    it('should update childcareenrollment', async () => {
      const updates = { classroom_name: 'updated value' };
      vi.mocked(repositories.childcareenrollment.update).mockResolvedValue({ ...mockChildcareEnrollment, ...updates });

      const response = await request(app)
        .patch(`/api/childcareenrollments/${mockChildcareEnrollment.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.childcareenrollment.update).toHaveBeenCalledWith(mockChildcareEnrollment.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/childcareenrollments/:id', () => {
    it('should soft delete childcareenrollment', async () => {
      vi.mocked(repositories.childcareenrollment.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/childcareenrollments/${mockChildcareEnrollment.id}`)
        .expect(204);

      expect(repositories.childcareenrollment.delete).toHaveBeenCalledWith(mockChildcareEnrollment.id);
    });
  });

});
