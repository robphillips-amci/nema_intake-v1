import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { createEligibilityRuleData } from '../../../tests-shared/factories/eligibilityruleFactory.js';

describe('EligibilityRule API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/eligibilityrules', () => {
    it('should create a new eligibilityrule', async () => {
      const data = createEligibilityRuleData();

      const response = await request(app)
        .post('/api/eligibilityrules')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/eligibilityrules')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });

    it('should validate rule_type enum values', async () => {
      const data = { ...createEligibilityRuleData(), rule_type: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilityrules')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('rule_type');
    });

    it('should validate applies_to enum values', async () => {
      const data = { ...createEligibilityRuleData(), applies_to: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilityrules')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('applies_to');
    });

    it('should validate operator enum values', async () => {
      const data = { ...createEligibilityRuleData(), operator: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilityrules')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('operator');
    });

    it('should validate rule_logic enum values', async () => {
      const data = { ...createEligibilityRuleData(), rule_logic: 'invalid_value' };

      const response = await request(app)
        .post('/api/eligibilityrules')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('rule_logic');
    });
  });

  describe('GET /api/eligibilityrules', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = createEligibilityRuleData();
      const data2 = createEligibilityRuleData();

      await request(app).post('/api/eligibilityrules').send(data1);
      await request(app).post('/api/eligibilityrules').send(data2);

      const response = await request(app)
        .get('/api/eligibilityrules')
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
      const data = createEligibilityRuleData();
      await request(app).post('/api/eligibilityrules').send(data);

      const response = await request(app)
        .get('/api/eligibilityrules')
        .query({ filter: JSON.stringify({ rule_code: data.rule_code }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/eligibilityrules')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/eligibilityrules/:id', () => {
    it('should return single eligibilityrule', async () => {
      const data = createEligibilityRuleData();
      const created = await request(app)
        .post('/api/eligibilityrules')
        .send(data);

      const response = await request(app)
        .get(`/api/eligibilityrules/${created.body.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/eligibilityrules/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/eligibilityrules/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/eligibilityrules/:id', () => {
    it('should update eligibilityrule', async () => {
      const data = createEligibilityRuleData();
      const created = await request(app)
        .post('/api/eligibilityrules')
        .send(data);

      const updates = { version: created.body.version, rule_code: 'updated-value' };
      const response = await request(app)
        .patch(`/api/eligibilityrules/${created.body.id}`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        rule_code: 'updated-value'
      });

    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/eligibilityrules/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, rule_code: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/eligibilityrules/:id', () => {
    it('should soft delete eligibilityrule', async () => {
      const data = createEligibilityRuleData();
      const created = await request(app)
        .post('/api/eligibilityrules')
        .send(data);

      await request(app)
        .delete(`/api/eligibilityrules/${created.body.id}`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(`/api/eligibilityrules/${created.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/eligibilityrules/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });


});
