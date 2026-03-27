import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createSurvivorData } from '../../../tests-shared/factories/survivorFactory.js';

describe('Survivor API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/survivors', () => {
    it('should create a new survivor', async () => {
      const data = createSurvivorData();

      const response = await request(app)
        .post('/api/survivors')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/survivors')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate citizenship_status enum values', async () => {
      const data = { ...createSurvivorData(), citizenship_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivors')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('citizenship_status');
    });

    it('should validate preferred_contact enum values', async () => {
      const data = { ...createSurvivorData(), preferred_contact: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivors')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('preferred_contact');
    });

    it('should validate preferred_language enum values', async () => {
      const data = { ...createSurvivorData(), preferred_language: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivors')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('preferred_language');
    });

    it('should validate relationship_to_head enum values', async () => {
      const data = { ...createSurvivorData(), relationship_to_head: 'invalid_value' };

      const response = await request(app)
        .post('/api/survivors')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('relationship_to_head');
    });
  });

  describe('GET /api/survivors', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createSurvivorData();
      const data2 = createSurvivorData();

      await request(app).post('/api/survivors').send(data1);
      await request(app).post('/api/survivors').send(data2);

      const response = await request(app)
        .get('/api/survivors')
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
      const data = createSurvivorData();
      await request(app).post('/api/survivors').send(data);

      const response = await request(app)
        .get('/api/survivors')
        .query({ filter: JSON.stringify({ disaster_event_id: data.disaster_event_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/survivors')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/survivors/:id', () => {
    it('should return single survivor', async () => {
      const data = createSurvivorData();
      const created = await request(app)
        .post('/api/survivors')
        .send(data);

      const response = await request(app)
        .get(`/api/survivors/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/survivors/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/survivors/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/survivors/:id', () => {
    it('should update survivor', async () => {
      const data = createSurvivorData();
      const created = await request(app)
        .post('/api/survivors')
        .send(data);

      const updates = { version: created.body.version, first_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/survivors/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        first_name: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/survivors/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, first_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/survivors/:id', () => {
    it('should soft delete survivor', async () => {
      const data = createSurvivorData();
      const created = await request(app)
        .post('/api/survivors')
        .send(data);

      await request(app)
        .delete(`/api/survivors/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/survivors/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/survivors/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
