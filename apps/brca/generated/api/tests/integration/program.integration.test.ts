import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createProgramData } from '../../../tests-shared/factories/programFactory.js';

describe('Program API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/programs', () => {
    it('should create a new program', async () => {
      const data = createProgramData();

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/programs')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate program_type enum values', async () => {
      const data = { ...createProgramData(), program_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('program_type');
    });

    it('should validate category enum values', async () => {
      const data = { ...createProgramData(), category: 'invalid_value' };

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('category');
    });

    it('should validate applies_to enum values', async () => {
      const data = { ...createProgramData(), applies_to: 'invalid_value' };

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('applies_to');
    });

    it('should validate funding_source enum values', async () => {
      const data = { ...createProgramData(), funding_source: 'invalid_value' };

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('funding_source');
    });

    it('should validate application_period enum values', async () => {
      const data = { ...createProgramData(), application_period: 'invalid_value' };

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('application_period');
    });

    it('should validate status enum values', async () => {
      const data = { ...createProgramData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/programs')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/programs', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createProgramData();
      const data2 = createProgramData();

      await request(app).post('/api/programs').send(data1);
      await request(app).post('/api/programs').send(data2);

      const response = await request(app)
        .get('/api/programs')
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
      const data = createProgramData();
      await request(app).post('/api/programs').send(data);

      const response = await request(app)
        .get('/api/programs')
        .query({ filter: JSON.stringify({ program_code: data.program_code }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/programs')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/programs/:id', () => {
    it('should return single program', async () => {
      const data = createProgramData();
      const created = await request(app)
        .post('/api/programs')
        .send(data);

      const response = await request(app)
        .get(`/api/programs/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/programs/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/programs/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/programs/:id', () => {
    it('should update program', async () => {
      const data = createProgramData();
      const created = await request(app)
        .post('/api/programs')
        .send(data);

      const updates = { version: created.body.version, program_code: 'updated-value' };
      const response = await request(app)
        .patch(`/api/programs/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        program_code: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/programs/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, program_code: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/programs/:id', () => {
    it('should soft delete program', async () => {
      const data = createProgramData();
      const created = await request(app)
        .post('/api/programs')
        .send(data);

      await request(app)
        .delete(`/api/programs/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/programs/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/programs/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
