import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createDisasterProgramData } from '../../../tests-shared/factories/disasterprogramFactory.js';

describe('DisasterProgram API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/disasterprograms', () => {
    it('should create a new disasterprogram', async () => {
      const data = createDisasterProgramData();

      const response = await request(app)
        .post('/api/disasterprograms')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/disasterprograms')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

  });

  describe('GET /api/disasterprograms', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createDisasterProgramData();
      const data2 = createDisasterProgramData();

      await request(app).post('/api/disasterprograms').send(data1);
      await request(app).post('/api/disasterprograms').send(data2);

      const response = await request(app)
        .get('/api/disasterprograms')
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
      const data = createDisasterProgramData();
      await request(app).post('/api/disasterprograms').send(data);

      const response = await request(app)
        .get('/api/disasterprograms')
        .query({ filter: JSON.stringify({ disaster_event_id: data.disaster_event_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/disasterprograms')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/disasterprograms/:id', () => {
    it('should return single disasterprogram', async () => {
      const data = createDisasterProgramData();
      const created = await request(app)
        .post('/api/disasterprograms')
        .send(data);

      const response = await request(app)
        .get(`/api/disasterprograms/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/disasterprograms/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/disasterprograms/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/disasterprograms/:id', () => {
    it('should update disasterprogram', async () => {
      const data = createDisasterProgramData();
      const created = await request(app)
        .post('/api/disasterprograms')
        .send(data);

      const updates = { version: created.body.version, custom_instructions: 'updated-value' };
      const response = await request(app)
        .patch(`/api/disasterprograms/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        custom_instructions: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/disasterprograms/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, custom_instructions: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/disasterprograms/:id', () => {
    it('should soft delete disasterprogram', async () => {
      const data = createDisasterProgramData();
      const created = await request(app)
        .post('/api/disasterprograms')
        .send(data);

      await request(app)
        .delete(`/api/disasterprograms/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/disasterprograms/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/disasterprograms/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
