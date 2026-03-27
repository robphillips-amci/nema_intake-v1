import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { costlineitemRouter } from '../../routes/costlineitems.js';
import type { CostLineItem } from '../../schemas/CostLineItem.js';
import { createCostLineItemData } from '../../../tests-shared/factories/costlineitemFactory.js';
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
    costlineitem: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('CostLineItem API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockCostLineItem: CostLineItem = {
    id: 'test-id',
    ...createCostLineItemData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/costlineitems', () => {
    it('should create a new costlineitem', async () => {
      const data = createCostLineItemData();
      vi.mocked(repositories.costlineitem.create).mockResolvedValue(mockCostLineItem);

      const response = await request(app)
        .post('/api/costlineitems')
        .send(data)
        .expect(201);

      expect(repositories.costlineitem.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockCostLineItem);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/costlineitems')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.costlineitem.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/costlineitems', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockCostLineItem],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.costlineitem.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/costlineitems')
        .expect(200);

      expect(repositories.costlineitem.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/costlineitems/:id', () => {
    it('should return single costlineitem', async () => {
      vi.mocked(repositories.costlineitem.findById).mockResolvedValue(mockCostLineItem);

      const response = await request(app)
        .get(`/api/costlineitems/${mockCostLineItem.id}`)
        .expect(200);

      expect(repositories.costlineitem.findById).toHaveBeenCalledWith(mockCostLineItem.id);
      expect(response.body).toMatchObject(mockCostLineItem);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.costlineitem.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/costlineitems/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/costlineitems/:id', () => {
    it('should update costlineitem', async () => {
      const updates = { description: 'updated value' };
      vi.mocked(repositories.costlineitem.update).mockResolvedValue({ ...mockCostLineItem, ...updates });

      const response = await request(app)
        .patch(`/api/costlineitems/${mockCostLineItem.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.costlineitem.update).toHaveBeenCalledWith(mockCostLineItem.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/costlineitems/:id', () => {
    it('should soft delete costlineitem', async () => {
      vi.mocked(repositories.costlineitem.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/costlineitems/${mockCostLineItem.id}`)
        .expect(204);

      expect(repositories.costlineitem.delete).toHaveBeenCalledWith(mockCostLineItem.id);
    });
  });

});
