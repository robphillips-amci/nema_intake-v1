import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createPersonData } from '../../../tests-shared/factories/personFactory.js';

describe('Person API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/persons', () => {
    it('should create a new person', async () => {
      const data = createPersonData();

      const response = await request(app)
        .post('/api/persons')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/persons')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate gender enum values', async () => {
      const data = { ...createPersonData(), gender: 'invalid_value' };

      const response = await request(app)
        .post('/api/persons')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('gender');
    });

    it('should validate ethnicity enum values', async () => {
      const data = { ...createPersonData(), ethnicity: 'invalid_value' };

      const response = await request(app)
        .post('/api/persons')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('ethnicity');
    });

    it('should validate relationship_to_head enum values', async () => {
      const data = { ...createPersonData(), relationship_to_head: 'invalid_value' };

      const response = await request(app)
        .post('/api/persons')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('relationship_to_head');
    });

    it('should validate primary_language enum values', async () => {
      const data = { ...createPersonData(), primary_language: 'invalid_value' };

      const response = await request(app)
        .post('/api/persons')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('primary_language');
    });
  });

  describe('GET /api/persons', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createPersonData();
      const data2 = createPersonData();

      await request(app).post('/api/persons').send(data1);
      await request(app).post('/api/persons').send(data2);

      const response = await request(app)
        .get('/api/persons')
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
      const data = createPersonData();
      await request(app).post('/api/persons').send(data);

      const response = await request(app)
        .get('/api/persons')
        .query({ filter: JSON.stringify({ first_name: data.first_name }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/persons')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/persons/:id', () => {
    it('should return single person', async () => {
      const data = createPersonData();
      const created = await request(app)
        .post('/api/persons')
        .send(data);

      const response = await request(app)
        .get(`/api/persons/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/persons/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/persons/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/persons/:id', () => {
    it('should update person', async () => {
      const data = createPersonData();
      const created = await request(app)
        .post('/api/persons')
        .send(data);

      const updates = { version: created.body.version, first_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/persons/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        first_name: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/persons/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, first_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/persons/:id', () => {
    it('should soft delete person', async () => {
      const data = createPersonData();
      const created = await request(app)
        .post('/api/persons')
        .send(data);

      await request(app)
        .delete(`/api/persons/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/persons/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/persons/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
