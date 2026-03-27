import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { personRouter } from '../../routes/persons.js';
import type { Person } from '../../schemas/Person.js';
import { createPersonData } from '../../../tests-shared/factories/personFactory.js';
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
    person: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('Person API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockPerson: Person = {
    id: 'test-id',
    ...createPersonData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/persons', () => {
    it('should create a new person', async () => {
      const data = createPersonData();
      vi.mocked(repositories.person.create).mockResolvedValue(mockPerson);

      const response = await request(app)
        .post('/api/persons')
        .send(data)
        .expect(201);

      expect(repositories.person.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockPerson);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/persons')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.person.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/persons', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockPerson],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.person.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/persons')
        .expect(200);

      expect(repositories.person.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/persons/:id', () => {
    it('should return single person', async () => {
      vi.mocked(repositories.person.findById).mockResolvedValue(mockPerson);

      const response = await request(app)
        .get(`/api/persons/${mockPerson.id}`)
        .expect(200);

      expect(repositories.person.findById).toHaveBeenCalledWith(mockPerson.id);
      expect(response.body).toMatchObject(mockPerson);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.person.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/persons/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/persons/:id', () => {
    it('should update person', async () => {
      const updates = { first_name: 'updated value' };
      vi.mocked(repositories.person.update).mockResolvedValue({ ...mockPerson, ...updates });

      const response = await request(app)
        .patch(`/api/persons/${mockPerson.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.person.update).toHaveBeenCalledWith(mockPerson.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/persons/:id', () => {
    it('should soft delete person', async () => {
      vi.mocked(repositories.person.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/persons/${mockPerson.id}`)
        .expect(204);

      expect(repositories.person.delete).toHaveBeenCalledWith(mockPerson.id);
    });
  });

});
