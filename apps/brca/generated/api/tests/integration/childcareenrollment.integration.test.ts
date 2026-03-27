import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createChildcareEnrollmentData } from '../../../tests-shared/factories/childcareenrollmentFactory.js';

describe('ChildcareEnrollment API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/childcareenrollments', () => {
    it('should create a new childcareenrollment', async () => {
      const data = createChildcareEnrollmentData();

      const response = await request(app)
        .post('/api/childcareenrollments')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/childcareenrollments')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate program_specific_type enum values', async () => {
      const data = { ...createChildcareEnrollmentData(), program_specific_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/childcareenrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('program_specific_type');
    });

    it('should validate funded_slot_type enum values', async () => {
      const data = { ...createChildcareEnrollmentData(), funded_slot_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/childcareenrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('funded_slot_type');
    });

    it('should validate tuition_payment_status enum values', async () => {
      const data = { ...createChildcareEnrollmentData(), tuition_payment_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/childcareenrollments')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('tuition_payment_status');
    });
  });

  describe('GET /api/childcareenrollments', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createChildcareEnrollmentData();
      const data2 = createChildcareEnrollmentData();

      await request(app).post('/api/childcareenrollments').send(data1);
      await request(app).post('/api/childcareenrollments').send(data2);

      const response = await request(app)
        .get('/api/childcareenrollments')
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
      const data = createChildcareEnrollmentData();
      await request(app).post('/api/childcareenrollments').send(data);

      const response = await request(app)
        .get('/api/childcareenrollments')
        .query({ filter: JSON.stringify({ child_id: data.child_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/childcareenrollments')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/childcareenrollments/:id', () => {
    it('should return single childcareenrollment', async () => {
      const data = createChildcareEnrollmentData();
      const created = await request(app)
        .post('/api/childcareenrollments')
        .send(data);

      const response = await request(app)
        .get(`/api/childcareenrollments/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/childcareenrollments/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/childcareenrollments/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/childcareenrollments/:id', () => {
    it('should update childcareenrollment', async () => {
      const data = createChildcareEnrollmentData();
      const created = await request(app)
        .post('/api/childcareenrollments')
        .send(data);

      const updates = { version: created.body.version, classroom_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/childcareenrollments/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        classroom_name: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/childcareenrollments/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, classroom_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/childcareenrollments/:id', () => {
    it('should soft delete childcareenrollment', async () => {
      const data = createChildcareEnrollmentData();
      const created = await request(app)
        .post('/api/childcareenrollments')
        .send(data);

      await request(app)
        .delete(`/api/childcareenrollments/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/childcareenrollments/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/childcareenrollments/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
