import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createIntakeApplicationData } from '../../../tests-shared/factories/intakeapplicationFactory.js';

describe('IntakeApplication API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/intakeapplications', () => {
    it('should create a new intakeapplication', async () => {
      const data = createIntakeApplicationData();

      const response = await request(app)
        .post('/api/intakeapplications')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/intakeapplications')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate current_section enum values', async () => {
      const data = { ...createIntakeApplicationData(), current_section: 'invalid_value' };

      const response = await request(app)
        .post('/api/intakeapplications')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('current_section');
    });

    it('should validate device_type enum values', async () => {
      const data = { ...createIntakeApplicationData(), device_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/intakeapplications')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('device_type');
    });

    it('should validate language_used enum values', async () => {
      const data = { ...createIntakeApplicationData(), language_used: 'invalid_value' };

      const response = await request(app)
        .post('/api/intakeapplications')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('language_used');
    });

    it('should validate status enum values', async () => {
      const data = { ...createIntakeApplicationData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/intakeapplications')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/intakeapplications', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createIntakeApplicationData();
      const data2 = createIntakeApplicationData();

      await request(app).post('/api/intakeapplications').send(data1);
      await request(app).post('/api/intakeapplications').send(data2);

      const response = await request(app)
        .get('/api/intakeapplications')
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
      const data = createIntakeApplicationData();
      await request(app).post('/api/intakeapplications').send(data);

      const response = await request(app)
        .get('/api/intakeapplications')
        .query({ filter: JSON.stringify({ disaster_event_id: data.disaster_event_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/intakeapplications')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/intakeapplications/:id', () => {
    it('should return single intakeapplication', async () => {
      const data = createIntakeApplicationData();
      const created = await request(app)
        .post('/api/intakeapplications')
        .send(data);

      const response = await request(app)
        .get(`/api/intakeapplications/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/intakeapplications/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/intakeapplications/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/intakeapplications/:id', () => {
    it('should update intakeapplication', async () => {
      const data = createIntakeApplicationData();
      const created = await request(app)
        .post('/api/intakeapplications')
        .send(data);

      const updates = { version: created.body.version, application_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/intakeapplications/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        application_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/intakeapplications/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, application_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/intakeapplications/:id', () => {
    it('should soft delete intakeapplication', async () => {
      const data = createIntakeApplicationData();
      const created = await request(app)
        .post('/api/intakeapplications')
        .send(data);

      await request(app)
        .delete(`/api/intakeapplications/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/intakeapplications/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/intakeapplications/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
