import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { equipmentRouter } from '../../routes/equipments.js';
import type { Equipment } from '../../schemas/Equipment.js';
import { createEquipmentData } from '../../../tests-shared/factories/equipmentFactory.js';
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
    equipment: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      transition: vi.fn()
    }
  }
}));

describe('Equipment API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockEquipment: Equipment = {
    id: 'test-id',
    ...createEquipmentData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1,
    state: 'draft'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/equipments', () => {
    it('should create a new equipment', async () => {
      const data = createEquipmentData();
      vi.mocked(repositories.equipment.create).mockResolvedValue(mockEquipment);

      const response = await request(app)
        .post('/api/equipments')
        .send(data)
        .expect(201);

      expect(repositories.equipment.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockEquipment);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/equipments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.equipment.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/equipments', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockEquipment],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.equipment.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/equipments')
        .expect(200);

      expect(repositories.equipment.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/equipments/:id', () => {
    it('should return single equipment', async () => {
      vi.mocked(repositories.equipment.findById).mockResolvedValue(mockEquipment);

      const response = await request(app)
        .get(`/api/equipments/${mockEquipment.id}`)
        .expect(200);

      expect(repositories.equipment.findById).toHaveBeenCalledWith(mockEquipment.id);
      expect(response.body).toMatchObject(mockEquipment);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.equipment.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/equipments/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/equipments/:id', () => {
    it('should update equipment', async () => {
      const updates = { description: 'updated value' };
      vi.mocked(repositories.equipment.update).mockResolvedValue({ ...mockEquipment, ...updates });

      const response = await request(app)
        .patch(`/api/equipments/${mockEquipment.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.equipment.update).toHaveBeenCalledWith(mockEquipment.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/equipments/:id', () => {
    it('should soft delete equipment', async () => {
      vi.mocked(repositories.equipment.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/equipments/${mockEquipment.id}`)
        .expect(204);

      expect(repositories.equipment.delete).toHaveBeenCalledWith(mockEquipment.id);
    });
  });

  describe('Lifecycle transitions', () => {
    it('should transition equipment state', async () => {
      vi.mocked(repositories.equipment.transition).mockResolvedValue(mockEquipment);

      const response = await request(app)
        .post(`/api/equipments/${mockEquipment.id}/transitions/start`)
        .expect(200);

      expect(repositories.equipment.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockEquipment);
    });
  });
});
