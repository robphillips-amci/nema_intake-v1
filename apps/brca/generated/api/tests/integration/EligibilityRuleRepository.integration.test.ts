import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { EligibilityRuleRepository } from '../../repositories/EligibilityRuleRepository';
import { cleanDatabase, getTestPool } from '../../../tests-shared/helpers/database';
import { createEligibilityRuleData } from '../../../tests-shared/factories/eligibilityruleFactory.js';

describe('EligibilityRuleRepository', () => {
  let repository: EligibilityRuleRepository;
  let pool: any;

  beforeAll(() => {
    pool = getTestPool();
    repository = new EligibilityRuleRepository(pool);
  });

  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('create', () => {
    it('should create eligibilityrule in database', async () => {
      const data = createEligibilityRuleData();

      const result = await repository.create(data);

      expect(result).toMatchObject({
        id: expect.any(String),
        ...data
      });

    });
  });

  describe('findById', () => {
    it('should find eligibilityrule by id', async () => {
      const data = createEligibilityRuleData();
      const created = await repository.create(data);

      const found = await repository.findById(created.id);

      expect(found).toMatchObject(created);
    });

    it('should return null for non-existent id', async () => {
      const found = await repository.findById('00000000-0000-0000-0000-000000000000');

      expect(found).toBeNull();
    });

    it('should not return soft-deleted records', async () => {
      const data = createEligibilityRuleData();
      const created = await repository.create(data);
      await repository.delete(created.id);

      const found = await repository.findById(created.id);

      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const data1 = createEligibilityRuleData();
      const data2 = createEligibilityRuleData();
      await repository.create(data1);
      await repository.create(data2);

      const result = await repository.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(2);
      expect(result.meta).toMatchObject({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1
      });
    });

    it('should handle pagination', async () => {
      // Create 15 records
      for (let i = 0; i < 15; i++) {
        await repository.create(createEligibilityRuleData());
      }

      const page1 = await repository.findAll({ page: 1, limit: 10 });
      const page2 = await repository.findAll({ page: 2, limit: 10 });

      expect(page1.data).toHaveLength(10);
      expect(page2.data).toHaveLength(5);
      expect(page1.meta.totalPages).toBe(2);
    });
  });

  describe('update', () => {
    it('should update eligibilityrule', async () => {
      const data = createEligibilityRuleData();
      const created = await repository.create(data);

      const updates = { rule_code: 'updated-value' };
      const updated = await repository.update(created.id, created.version, updates);

      expect(updated).toMatchObject({
        id: created.id,
        ...updates
      });

    });

    it('should throw error for non-existent id', async () => {
      await expect(
        repository.update('00000000-0000-0000-0000-000000000000', 1, { rule_code: 'test' })
      ).rejects.toThrow('Entity not found');
    });

    it('should increment version on update', async () => {
      const data = createEligibilityRuleData();
      const created = await repository.create(data);

      const updated = await repository.update(created.id, created.version, { rule_code: 'updated' });

      expect(updated.version).toBe(created.version + 1);
    });
  });

  describe('delete', () => {
    it('should soft delete eligibilityrule', async () => {
      const data = createEligibilityRuleData();
      const created = await repository.create(data);

      await repository.delete(created.id);

      const found = await repository.findById(created.id);
      expect(found).toBeNull();

      // Verify it's soft deleted in database
      const result = await pool.query(
        'SELECT deleted_at FROM eligibilityrules WHERE id = $1',
        [created.id]
      );
      expect(result.rows[0].deleted_at).not.toBeNull();
    });

    it('should throw error for non-existent id', async () => {
      await expect(
        repository.delete('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Entity not found');
    });
  });
});
