import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createIncidentUpdateData } from '../../../tests-shared/factories/incidentupdateFactory.js';

describe('IncidentUpdate API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/incidentupdates', () => {
    it('should create a new incidentupdate', async () => {
      const data = createIncidentUpdateData();

      const response = await request(app)
        .post('/api/incidentupdates')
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
        .post('/api/incidentupdates')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate update_type enum values', async () => {
      const data = { ...createIncidentUpdateData(), update_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/incidentupdates')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('update_type');
    });

    it('should validate visibility enum values', async () => {
      const data = { ...createIncidentUpdateData(), visibility: 'invalid_value' };

      const response = await request(app)
        .post('/api/incidentupdates')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('visibility');
    });
  });

  describe('GET /api/incidentupdates', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createIncidentUpdateData();
      const data2 = createIncidentUpdateData();

      await request(app).post('/api/incidentupdates').send(data1);
      await request(app).post('/api/incidentupdates').send(data2);

      const response = await request(app)
        .get('/api/incidentupdates')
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
      const data = createIncidentUpdateData();
      await request(app).post('/api/incidentupdates').send(data);

      const response = await request(app)
        .get('/api/incidentupdates')
        .query({ filter: JSON.stringify({ incident_ref: data.incident_ref }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/incidentupdates')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/incidentupdates/:id', () => {
    it('should return single incidentupdate', async () => {
      const data = createIncidentUpdateData();
      const created = await request(app)
        .post('/api/incidentupdates')
        .send(data);

      const response = await request(app)
        .get(`/api/incidentupdates/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/incidentupdates/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/incidentupdates/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/incidentupdates/:id', () => {
    it('should update incidentupdate', async () => {
      const data = createIncidentUpdateData();
      const created = await request(app)
        .post('/api/incidentupdates')
        .send(data);

      const updates = { version: created.body.version, update_text: 'updated-value' };
      const response = await request(app)
        .patch(`/api/incidentupdates/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        update_text: 'updated-value'
      });
      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/incidentupdates/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, update_text: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/incidentupdates/:id', () => {
    it('should soft delete incidentupdate', async () => {
      const data = createIncidentUpdateData();
      const created = await request(app)
        .post('/api/incidentupdates')
        .send(data);

      await request(app)
        .delete(`/api/incidentupdates/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/incidentupdates/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/incidentupdates/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
