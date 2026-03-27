import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createVolunteerData } from '../../../tests-shared/factories/volunteerFactory.js';

describe('Volunteer API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/volunteers', () => {
    it('should create a new volunteer', async () => {
      const data = createVolunteerData();

      const response = await request(app)
        .post('/api/volunteers')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/volunteers')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate volunteer_type enum values', async () => {
      const data = { ...createVolunteerData(), volunteer_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/volunteers')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('volunteer_type');
    });

    it('should validate status enum values', async () => {
      const data = { ...createVolunteerData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/volunteers')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });

    it('should validate background_check_status enum values', async () => {
      const data = { ...createVolunteerData(), background_check_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/volunteers')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('background_check_status');
    });

    it('should validate exit_reason enum values', async () => {
      const data = { ...createVolunteerData(), exit_reason: 'invalid_value' };

      const response = await request(app)
        .post('/api/volunteers')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('exit_reason');
    });
  });

  describe('GET /api/volunteers', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createVolunteerData();
      const data2 = createVolunteerData();

      await request(app).post('/api/volunteers').send(data1);
      await request(app).post('/api/volunteers').send(data2);

      const response = await request(app)
        .get('/api/volunteers')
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
      const data = createVolunteerData();
      await request(app).post('/api/volunteers').send(data);

      const response = await request(app)
        .get('/api/volunteers')
        .query({ filter: JSON.stringify({ volunteer_number: data.volunteer_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/volunteers')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/volunteers/:id', () => {
    it('should return single volunteer', async () => {
      const data = createVolunteerData();
      const created = await request(app)
        .post('/api/volunteers')
        .send(data);

      const response = await request(app)
        .get(`/api/volunteers/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/volunteers/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/volunteers/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/volunteers/:id', () => {
    it('should update volunteer', async () => {
      const data = createVolunteerData();
      const created = await request(app)
        .post('/api/volunteers')
        .send(data);

      const updates = { version: created.body.version, volunteer_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/volunteers/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        volunteer_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/volunteers/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, volunteer_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/volunteers/:id', () => {
    it('should soft delete volunteer', async () => {
      const data = createVolunteerData();
      const created = await request(app)
        .post('/api/volunteers')
        .send(data);

      await request(app)
        .delete(`/api/volunteers/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/volunteers/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/volunteers/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
