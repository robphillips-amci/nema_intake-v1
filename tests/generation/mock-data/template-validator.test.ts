import { describe, it, expect } from 'vitest';
import { TemplateValidator } from '../../../src/generation/mock-data/template-validator.js';
import type { MockDataTemplate } from '../../../src/generation/mock-data/types.js';

describe('TemplateValidator', () => {
  describe('valid templates', () => {
    it('should accept minimal valid template', () => {
      const template: MockDataTemplate = {
        name: 'simple-test',
        description: 'A simple test template',
        entities: {
          incidents: {
            count: 10
          }
        }
      };

      const validator = new TemplateValidator();
      const result = validator.validate(template);

      expect(result.valid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should accept template with parameters', () => {
      const template: MockDataTemplate = {
        name: 'parameterized-test',
        description: 'Template with parameters',
        parameters: {
          centerLat: { type: 'number', default: 29.76 },
          startTime: { type: 'datetime', default: 'now' },
          severity: { type: 'enum', values: ['low', 'high'], default: 'low' }
        },
        entities: {
          incidents: {
            count: 20
          }
        }
      };

      const validator = new TemplateValidator();
      const result = validator.validate(template);

      expect(result.valid).toBe(true);
    });
  });

  describe('invalid templates', () => {
    it('should reject template without name', () => {
      const template = {
        description: 'Missing name',
        entities: {}
      } as any;

      const validator = new TemplateValidator();
      const result = validator.validate(template);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('name is required');
    });

    it('should reject template without entities', () => {
      const template = {
        name: 'no-entities',
        description: 'Missing entities'
      } as any;

      const validator = new TemplateValidator();
      const result = validator.validate(template);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('entities is required');
    });

    it('should reject invalid parameter type', () => {
      const template: MockDataTemplate = {
        name: 'invalid-param',
        description: 'Invalid parameter type',
        parameters: {
          badParam: { type: 'invalid-type' as any }
        },
        entities: {
          incidents: { count: 10 }
        }
      };

      const validator = new TemplateValidator();
      const result = validator.validate(template);

      expect(result.valid).toBe(false);
      expect(result.errors?.[0]).toContain('Invalid parameter type');
    });

    it('should reject template name with invalid characters', () => {
      const template: MockDataTemplate = {
        name: 'Invalid Template Name!',
        description: 'Spaces and special chars not allowed',
        entities: {
          incidents: { count: 10 }
        }
      };

      const validator = new TemplateValidator();
      const result = validator.validate(template);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Template name must be lowercase with hyphens only');
    });
  });
});
