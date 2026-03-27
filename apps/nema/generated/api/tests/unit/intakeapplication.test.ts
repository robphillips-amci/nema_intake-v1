import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { intakeapplicationRouter } from '../../routes/intakeapplications.js';
import type { IntakeApplication } from '../../schemas/IntakeApplication.js';
import { createIntakeApplicationData } from '../../../tests-shared/factories/intakeapplicationFactory.js';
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
    intakeapplication: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('IntakeApplication API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockIntakeApplication: IntakeApplication = {
    id: 'test-id',
    ...createIntakeApplicationData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/intakeapplications', () => {
    it('should create a new intakeapplication', async () => {
      const data = createIntakeApplicationData();
      vi.mocked(repositories.intakeapplication.create).mockResolvedValue(mockIntakeApplication);

      const response = await request(app)
        .post('/api/intakeapplications')
        .send(data)
        .expect(201);

      expect(repositories.intakeapplication.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockIntakeApplication);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/intakeapplications')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.intakeapplication.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/intakeapplications', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockIntakeApplication],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.intakeapplication.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/intakeapplications')
        .expect(200);

      expect(repositories.intakeapplication.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/intakeapplications/:id', () => {
    it('should return single intakeapplication', async () => {
      vi.mocked(repositories.intakeapplication.findById).mockResolvedValue(mockIntakeApplication);

      const response = await request(app)
        .get(`/api/intakeapplications/${mockIntakeApplication.id}`)
        .expect(200);

      expect(repositories.intakeapplication.findById).toHaveBeenCalledWith(mockIntakeApplication.id);
      expect(response.body).toMatchObject(mockIntakeApplication);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.intakeapplication.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/intakeapplications/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/intakeapplications/:id', () => {
    it('should update intakeapplication', async () => {
      const updates = { application_number: 'updated value' };
      vi.mocked(repositories.intakeapplication.update).mockResolvedValue({ ...mockIntakeApplication, ...updates });

      const response = await request(app)
        .patch(`/api/intakeapplications/${mockIntakeApplication.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.intakeapplication.update).toHaveBeenCalledWith(mockIntakeApplication.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/intakeapplications/:id', () => {
    it('should soft delete intakeapplication', async () => {
      vi.mocked(repositories.intakeapplication.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/intakeapplications/${mockIntakeApplication.id}`)
        .expect(204);

      expect(repositories.intakeapplication.delete).toHaveBeenCalledWith(mockIntakeApplication.id);
    });
  });

});
