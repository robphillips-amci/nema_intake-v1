import { describe, it, expect } from 'vitest';
import { SmartDefaultsEngine } from '../../../src/generation/mock-data/smart-defaults.js';

describe('SmartDefaultsEngine', () => {
  describe('field name inference', () => {
    it('should generate sentence for title field', () => {
      const engine = new SmartDefaultsEngine({});
      const rule = engine.inferRule('title', 'string', {});

      expect(rule).toContain('lorem.sentence');
    });

    it('should generate email for email field', () => {
      const engine = new SmartDefaultsEngine({});
      const rule = engine.inferRule('email', 'string', {});

      expect(rule).toContain('internet.email');
    });

    it('should generate phone for phone field', () => {
      const engine = new SmartDefaultsEngine({});
      const rule = engine.inferRule('phone', 'string', {});

      expect(rule).toContain('phone.number');
    });

    it('should generate coordinates for latitude/longitude', () => {
      const engine = new SmartDefaultsEngine({});
      const latRule = engine.inferRule('latitude', 'number', {});
      const lngRule = engine.inferRule('longitude', 'number', {});

      expect(latRule).toContain('location.latitude');
      expect(lngRule).toContain('location.longitude');
    });
  });

  describe('field type inference', () => {
    it('should use random.word for generic string', () => {
      const engine = new SmartDefaultsEngine({});
      const rule = engine.inferRule('status_value', 'string', {});

      expect(rule).toContain('lorem.word');
    });

    it('should use random.number for generic number', () => {
      const engine = new SmartDefaultsEngine({});
      const rule = engine.inferRule('count', 'number', {});

      expect(rule).toContain('number.int');
    });

    it('should use date.recent for date fields', () => {
      const engine = new SmartDefaultsEngine({});
      const rule = engine.inferRule('reported_date', 'date', {});

      expect(rule).toContain('date.recent');
    });
  });

  describe('constraint-aware generation', () => {
    it('should use enum values from manifest', () => {
      const engine = new SmartDefaultsEngine({});
      const constraints = {
        type: 'enum',
        values: ['low', 'medium', 'high']
      };

      const rule = engine.inferRule('severity', 'string', constraints);

      expect(rule).toContain('random.arrayElement');
      expect(rule).toContain('low');
      expect(rule).toContain('medium');
      expect(rule).toContain('high');
    });

    it('should respect min/max for numbers', () => {
      const engine = new SmartDefaultsEngine({});
      const constraints = {
        min: 1,
        max: 100
      };

      const rule = engine.inferRule('priority', 'number', constraints);

      expect(rule).toContain('number.int');
      expect(rule).toContain('min: 1');
      expect(rule).toContain('max: 100');
    });
  });

  describe('user field defaults', () => {
    it('should use systemUserId for created_by', () => {
      const systemUserId = '00000000-0000-0000-0000-000000000001';
      const engine = new SmartDefaultsEngine({ systemUserId });
      const rule = engine.inferRule('created_by', 'string', {});

      expect(rule).toBe(systemUserId);
    });

    it('should use systemUserId for updated_by', () => {
      const systemUserId = '00000000-0000-0000-0000-000000000001';
      const engine = new SmartDefaultsEngine({ systemUserId });
      const rule = engine.inferRule('updated_by', 'string', {});

      expect(rule).toBe(systemUserId);
    });

    it('should use default platform system user when not provided', () => {
      const engine = new SmartDefaultsEngine({});
      const createdByRule = engine.inferRule('created_by', 'string', {});
      const updatedByRule = engine.inferRule('updated_by', 'string', {});

      expect(createdByRule).toBe('00000000-0000-0000-0000-000000000001');
      expect(updatedByRule).toBe('00000000-0000-0000-0000-000000000001');
    });
  });

  describe('computed field skipping', () => {
    it('should return SKIP for computed fields', () => {
      const engine = new SmartDefaultsEngine({});
      const constraints = { computed: true };

      const rule = engine.inferRule('age', 'number', constraints);

      expect(rule).toBe('SKIP_COMPUTED');
    });
  });
});
