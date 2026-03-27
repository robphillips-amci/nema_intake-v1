import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createFacilityData } from '../../../tests-shared/factories/facilityFactory.js';

describe('Facility API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/facilitys', () => {
    it('should create a new facility', async () => {
      const data = createFacilityData();

      const response = await request(app)
        .post('/api/facilitys')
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
        .post('/api/facilitys')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate facility_type enum values', async () => {
      const data = { ...createFacilityData(), facility_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/facilitys')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('facility_type');
    });

    it('should validate historic_register_status enum values', async () => {
      const data = { ...createFacilityData(), historic_register_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/facilitys')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('historic_register_status');
    });
  });

  describe('GET /api/facilitys', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createFacilityData();
      const data2 = createFacilityData();

      await request(app).post('/api/facilitys').send(data1);
      await request(app).post('/api/facilitys').send(data2);

      const response = await request(app)
        .get('/api/facilitys')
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
      const data = createFacilityData();
      await request(app).post('/api/facilitys').send(data);

      const response = await request(app)
        .get('/api/facilitys')
        .query({ filter: JSON.stringify({ facility_id: data.facility_id }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/facilitys')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/facilitys/:id', () => {
    it('should return single facility', async () => {
      const data = createFacilityData();
      const created = await request(app)
        .post('/api/facilitys')
        .send(data);

      const response = await request(app)
        .get(`/api/facilitys/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/facilitys/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/facilitys/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/facilitys/:id', () => {
    it('should update facility', async () => {
      const data = createFacilityData();
      const created = await request(app)
        .post('/api/facilitys')
        .send(data);

      const updates = { version: created.body.version, facility_name: 'updated-value' };
      const response = await request(app)
        .patch(`/api/facilitys/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        facility_name: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/facilitys/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, facility_name: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/facilitys/:id', () => {
    it('should soft delete facility', async () => {
      const data = createFacilityData();
      const created = await request(app)
        .post('/api/facilitys')
        .send(data);

      await request(app)
        .delete(`/api/facilitys/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/facilitys/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/facilitys/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
