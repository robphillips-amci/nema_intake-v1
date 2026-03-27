import { describe, it, expect } from 'vitest';
import { ParameterResolver } from '../../../src/generation/mock-data/parameter-resolver.js';
import type { TemplateParameter } from '../../../src/generation/mock-data/types.js';

describe('ParameterResolver', () => {
  describe('merging with defaults', () => {
    it('should use default when no user input provided', () => {
      const params: Record<string, TemplateParameter> = {
        centerLat: { type: 'number', default: 29.76 }
      };

      const resolver = new ParameterResolver(params);
      const result = resolver.resolve({});

      expect(result.centerLat).toBe(29.76);
    });

    it('should override default with user input', () => {
      const params: Record<string, TemplateParameter> = {
        centerLat: { type: 'number', default: 29.76 }
      };

      const resolver = new ParameterResolver(params);
      const result = resolver.resolve({ centerLat: 34.05 });

      expect(result.centerLat).toBe(34.05);
    });

    it('should handle multiple parameters', () => {
      const params: Record<string, TemplateParameter> = {
        centerLat: { type: 'number', default: 29.76 },
        centerLng: { type: 'number', default: -95.37 },
        severity: { type: 'enum', values: ['low', 'high'], default: 'low' }
      };

      const resolver = new ParameterResolver(params);
      const result = resolver.resolve({ centerLat: 34.05 });

      expect(result.centerLat).toBe(34.05);
      expect(result.centerLng).toBe(-95.37);
      expect(result.severity).toBe('low');
    });
  });

  describe('type validation', () => {
    it('should validate number type', () => {
      const params: Record<string, TemplateParameter> = {
        count: { type: 'number', default: 10 }
      };

      const resolver = new ParameterResolver(params);

      expect(() => resolver.resolve({ count: 'invalid' })).toThrow('Parameter \'count\' must be a number');
    });

    it('should validate integer type', () => {
      const params: Record<string, TemplateParameter> = {
        count: { type: 'integer', default: 10 }
      };

      const resolver = new ParameterResolver(params);

      expect(() => resolver.resolve({ count: 10.5 })).toThrow('Parameter \'count\' must be an integer');
    });

    it('should validate enum values', () => {
      const params: Record<string, TemplateParameter> = {
        severity: { type: 'enum', values: ['low', 'medium', 'high'], default: 'low' }
      };

      const resolver = new ParameterResolver(params);

      expect(() => resolver.resolve({ severity: 'invalid' })).toThrow('Parameter \'severity\' must be one of: low, medium, high');
    });

    it('should validate min/max range', () => {
      const params: Record<string, TemplateParameter> = {
        count: { type: 'number', min: 1, max: 100, default: 10 }
      };

      const resolver = new ParameterResolver(params);

      expect(() => resolver.resolve({ count: 150 })).toThrow('Parameter \'count\' must be between 1 and 100');
    });
  });

  describe('special values', () => {
    it('should resolve "now" for datetime', () => {
      const params: Record<string, TemplateParameter> = {
        startTime: { type: 'datetime', default: 'now' }
      };

      const resolver = new ParameterResolver(params);
      const result = resolver.resolve({});

      const now = new Date();
      const resolved = new Date(result.startTime);

      // Should be within 1 second of now
      expect(Math.abs(now.getTime() - resolved.getTime())).toBeLessThan(1000);
    });
  });
});
