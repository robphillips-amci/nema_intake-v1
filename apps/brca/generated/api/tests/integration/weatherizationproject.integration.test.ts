import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createWeatherizationProjectData } from '../../../tests-shared/factories/weatherizationprojectFactory.js';

describe('WeatherizationProject API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/weatherizationprojects', () => {
    it('should create a new weatherizationproject', async () => {
      const data = createWeatherizationProjectData();

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate property_type enum values', async () => {
      const data = { ...createWeatherizationProjectData(), property_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('property_type');
    });

    it('should validate heating_fuel enum values', async () => {
      const data = { ...createWeatherizationProjectData(), heating_fuel: 'invalid_value' };

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('heating_fuel');
    });

    it('should validate payment_status enum values', async () => {
      const data = { ...createWeatherizationProjectData(), payment_status: 'invalid_value' };

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('payment_status');
    });

    it('should validate funding_source enum values', async () => {
      const data = { ...createWeatherizationProjectData(), funding_source: 'invalid_value' };

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('funding_source');
    });

    it('should validate status enum values', async () => {
      const data = { ...createWeatherizationProjectData(), status: 'invalid_value' };

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('status');
    });
  });

  describe('GET /api/weatherizationprojects', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createWeatherizationProjectData();
      const data2 = createWeatherizationProjectData();

      await request(app).post('/api/weatherizationprojects').send(data1);
      await request(app).post('/api/weatherizationprojects').send(data2);

      const response = await request(app)
        .get('/api/weatherizationprojects')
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
      const data = createWeatherizationProjectData();
      await request(app).post('/api/weatherizationprojects').send(data);

      const response = await request(app)
        .get('/api/weatherizationprojects')
        .query({ filter: JSON.stringify({ project_number: data.project_number }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/weatherizationprojects')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/weatherizationprojects/:id', () => {
    it('should return single weatherizationproject', async () => {
      const data = createWeatherizationProjectData();
      const created = await request(app)
        .post('/api/weatherizationprojects')
        .send(data);

      const response = await request(app)
        .get(`/api/weatherizationprojects/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/weatherizationprojects/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/weatherizationprojects/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/weatherizationprojects/:id', () => {
    it('should update weatherizationproject', async () => {
      const data = createWeatherizationProjectData();
      const created = await request(app)
        .post('/api/weatherizationprojects')
        .send(data);

      const updates = { version: created.body.version, project_number: 'updated-value' };
      const response = await request(app)
        .patch(`/api/weatherizationprojects/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        project_number: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/weatherizationprojects/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, project_number: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/weatherizationprojects/:id', () => {
    it('should soft delete weatherizationproject', async () => {
      const data = createWeatherizationProjectData();
      const created = await request(app)
        .post('/api/weatherizationprojects')
        .send(data);

      await request(app)
        .delete(`/api/weatherizationprojects/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/weatherizationprojects/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/weatherizationprojects/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
