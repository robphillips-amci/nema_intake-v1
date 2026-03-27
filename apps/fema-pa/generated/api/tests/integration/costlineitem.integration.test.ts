import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createCostLineItemData } from '../../../tests-shared/factories/costlineitemFactory.js';

describe('CostLineItem API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/costlineitems', () => {
    it('should create a new costlineitem', async () => {
      const data = createCostLineItemData();

      const response = await request(app)
        .post('/api/costlineitems')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });
      expect(response.body.created_at).toBeDefined();
      expect(response.body.updated_at).toBeDefined();
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/costlineitems')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate cost_type enum values', async () => {
      const data = { ...createCostLineItemData(), cost_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/costlineitems')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('cost_type');
    });
  });

  describe('GET /api/costlineitems', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createCostLineItemData();
      const data2 = createCostLineItemData();

      await request(app).post('/api/costlineitems').send(data1);
      await request(app).post('/api/costlineitems').send(data2);

      const response = await request(app)
        .get('/api/costlineitems')
        .expect(200);

      expect(response.body).toMatchObject({
        data: expect.arrayContaining([
          expect.objectContaining(data1),
          expect.objectContaining(data2)
        ]),
        meta: {
          page: 1,
          limit: 50,
          total: 2,
          totalPages: 1
        }
      });
    });

    it('should filter results', async () => {
      const data = createCostLineItemData();
      await request(app).post('/api/costlineitems').send(data);

      const response = await request(app)
        .get('/api/costlineitems')
        .query({ filter: JSON.stringify({ project_worksheet_id: data.project_worksheet_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/costlineitems')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/costlineitems/:id', () => {
    it('should return single costlineitem', async () => {
      const data = createCostLineItemData();
      const created = await request(app)
        .post('/api/costlineitems')
        .send(data);

      const response = await request(app)
        .get(`/api/costlineitems/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/costlineitems/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/costlineitems/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/costlineitems/:id', () => {
    it('should update costlineitem', async () => {
      const data = createCostLineItemData();
      const created = await request(app)
        .post('/api/costlineitems')
        .send(data);

      const updates = { version: created.body.version, description: 'updated-value' };
      const response = await request(app)
        .patch(`/api/costlineitems/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        description: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/costlineitems/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, description: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/costlineitems/:id', () => {
    it('should soft delete costlineitem', async () => {
      const data = createCostLineItemData();
      const created = await request(app)
        .post('/api/costlineitems')
        .send(data);

      await request(app)
        .delete(`/api/costlineitems/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/costlineitems/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/costlineitems/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
