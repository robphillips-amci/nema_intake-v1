import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createEnrollmentData } from '../../../tests-shared/factories/enrollmentFactory.js';

describe('Enrollment API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/enrollments', () => {
    it('should create a new enrollment', async () => {
      const data = createEnrollmentData();

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/enrollments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate program_type enum values', async () => {
      const data = { ...createEnrollmentData(), program_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('program_type');
    });

    it('should validate funding_source enum values', async () => {
      const data = { ...createEnrollmentData(), funding_source: 'invalid_value' };

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('funding_source');
    });

    it('should validate status enum values', async () => {
      const data = { ...createEnrollmentData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });

    it('should validate exit_reason enum values', async () => {
      const data = { ...createEnrollmentData(), exit_reason: 'invalid_value' };

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('exit_reason');
    });

    it('should validate recertification_status enum values', async () => {
      const data = { ...createEnrollmentData(), recertification_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/enrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('recertification_status');
    });
  });

  describe('GET /api/enrollments', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createEnrollmentData();
      const data2 = createEnrollmentData();

      await request(app).post('/api/enrollments').send(data1);
      await request(app).post('/api/enrollments').send(data2);

      const response = await request(app)
        .get('/api/enrollments')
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
      const data = createEnrollmentData();
      await request(app).post('/api/enrollments').send(data);

      const response = await request(app)
        .get('/api/enrollments')
        .query({ filter: JSON.stringify({ enrollment_number: data.enrollment_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/enrollments')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/enrollments/:id', () => {
    it('should return single enrollment', async () => {
      const data = createEnrollmentData();
      const created = await request(app)
        .post('/api/enrollments')
        .send(data);

      const response = await request(app)
        .get(`/api/enrollments/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/enrollments/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/enrollments/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/enrollments/:id', () => {
    it('should update enrollment', async () => {
      const data = createEnrollmentData();
      const created = await request(app)
        .post('/api/enrollments')
        .send(data);

      const updates = { version: created.body.version, enrollment_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/enrollments/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        enrollment_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/enrollments/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, enrollment_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/enrollments/:id', () => {
    it('should soft delete enrollment', async () => {
      const data = createEnrollmentData();
      const created = await request(app)
        .post('/api/enrollments')
        .send(data);

      await request(app)
        .delete(`/api/enrollments/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/enrollments/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/enrollments/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
