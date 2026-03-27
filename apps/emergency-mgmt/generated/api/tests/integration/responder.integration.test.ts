import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createResponderData } from '../../../tests-shared/factories/responderFactory.js';

describe('Responder API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/responders', () => {
    it('should create a new responder', async () => {
      const data = createResponderData();

      const response = await request(app)
        .post('/api/responders')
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
        .post('/api/responders')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate availability_status enum values', async () => {
      const data = { ...createResponderData(), availability_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/responders')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('availability_status');
    });
  });

  describe('GET /api/responders', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createResponderData();
      const data2 = createResponderData();

      await request(app).post('/api/responders').send(data1);
      await request(app).post('/api/responders').send(data2);

      const response = await request(app)
        .get('/api/responders')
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
      const data = createResponderData();
      await request(app).post('/api/responders').send(data);

      const response = await request(app)
        .get('/api/responders')
        .query({ filter: JSON.stringify({ user_id: data.user_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/responders')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/responders/:id', () => {
    it('should return single responder', async () => {
      const data = createResponderData();
      const created = await request(app)
        .post('/api/responders')
        .send(data);

      const response = await request(app)
        .get(`/api/responders/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/responders/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/responders/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/responders/:id', () => {
    it('should update responder', async () => {
      const data = createResponderData();
      const created = await request(app)
        .post('/api/responders')
        .send(data);

      const updates = { version: created.body.version, contact_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/responders/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        contact_number: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/responders/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, contact_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/responders/:id', () => {
    it('should soft delete responder', async () => {
      const data = createResponderData();
      const created = await request(app)
        .post('/api/responders')
        .send(data);

      await request(app)
        .delete(`/api/responders/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/responders/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/responders/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
