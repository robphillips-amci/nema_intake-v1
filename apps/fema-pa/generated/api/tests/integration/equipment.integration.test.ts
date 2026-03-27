import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createEquipmentData } from '../../../tests-shared/factories/equipmentFactory.js';

describe('Equipment API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/equipments', () => {
    it('should create a new equipment', async () => {
      const data = createEquipmentData();

      const response = await request(app)
        .post('/api/equipments')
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
        .post('/api/equipments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate ownership_status enum values', async () => {
      const data = { ...createEquipmentData(), ownership_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/equipments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('ownership_status');
    });
  });

  describe('GET /api/equipments', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createEquipmentData();
      const data2 = createEquipmentData();

      await request(app).post('/api/equipments').send(data1);
      await request(app).post('/api/equipments').send(data2);

      const response = await request(app)
        .get('/api/equipments')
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
      const data = createEquipmentData();
      await request(app).post('/api/equipments').send(data);

      const response = await request(app)
        .get('/api/equipments')
        .query({ filter: JSON.stringify({ equipment_id: data.equipment_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/equipments')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/equipments/:id', () => {
    it('should return single equipment', async () => {
      const data = createEquipmentData();
      const created = await request(app)
        .post('/api/equipments')
        .send(data);

      const response = await request(app)
        .get(`/api/equipments/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/equipments/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/equipments/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/equipments/:id', () => {
    it('should update equipment', async () => {
      const data = createEquipmentData();
      const created = await request(app)
        .post('/api/equipments')
        .send(data);

      const updates = { version: created.body.version, description: 'updated-value' };
      const response = await request(app)
        .patch(`/api/equipments/${created.body.id}`)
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
        .patch('/api/equipments/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, description: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/equipments/:id', () => {
    it('should soft delete equipment', async () => {
      const data = createEquipmentData();
      const created = await request(app)
        .post('/api/equipments')
        .send(data);

      await request(app)
        .delete(`/api/equipments/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/equipments/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/equipments/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
