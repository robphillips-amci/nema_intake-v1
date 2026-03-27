import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { volunteerRouter } from '../../routes/volunteers.js';
import type { Volunteer } from '../../schemas/Volunteer.js';
import { createVolunteerData } from '../../../tests-shared/factories/volunteerFactory.js';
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
    volunteer: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Volunteer API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockVolunteer: Volunteer = {
    id: 'test-id',
    ...createVolunteerData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/volunteers', () => {
    it('should create a new volunteer', async () => {
      const data = createVolunteerData();
      vi.mocked(repositories.volunteer.create).mockResolvedValue(mockVolunteer);

      const response = await request(app)
        .post('/api/volunteers')
        .send(data)
        .expect(201);

      expect(repositories.volunteer.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockVolunteer);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/volunteers')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.volunteer.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/volunteers', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockVolunteer],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.volunteer.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/volunteers')
        .expect(200);

      expect(repositories.volunteer.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/volunteers/:id', () => {
    it('should return single volunteer', async () => {
      vi.mocked(repositories.volunteer.findById).mockResolvedValue(mockVolunteer);

      const response = await request(app)
        .get(`/api/volunteers/${mockVolunteer.id}`)
        .expect(200);

      expect(repositories.volunteer.findById).toHaveBeenCalledWith(mockVolunteer.id);
      expect(response.body).toMatchObject(mockVolunteer);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.volunteer.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/volunteers/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/volunteers/:id', () => {
    it('should update volunteer', async () => {
      const updates = { volunteer_number: 'updated value' };
      vi.mocked(repositories.volunteer.update).mockResolvedValue({ ...mockVolunteer, ...updates });

      const response = await request(app)
        .patch(`/api/volunteers/${mockVolunteer.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.volunteer.update).toHaveBeenCalledWith(mockVolunteer.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/volunteers/:id', () => {
    it('should soft delete volunteer', async () => {
      vi.mocked(repositories.volunteer.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/volunteers/${mockVolunteer.id}`)
        .expect(204);

      expect(repositories.volunteer.delete).toHaveBeenCalledWith(mockVolunteer.id);
    });
  });

});
