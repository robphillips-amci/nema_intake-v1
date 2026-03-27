/**
 * SchemaValidator Tests
 *
 * Tests for schema validation - the core of structural governance.
 * Invalid data must be impossible to store.
 */

import { describe, it, expect } from 'vitest';
import { SchemaValidator } from '../../../src/core/validation/SchemaValidator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('SchemaValidator', () => {
  const validator = new SchemaValidator();

  const testManifest: EntityManifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    version: '1.0.0',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'description', type: 'text', required: false },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'], required: true },
      { name: 'estimated_cost', type: 'integer', required: false },
      { name: 'quantity', type: 'integer', required: false },
      { name: 'price', type: 'number', required: false },
      { name: 'is_active', type: 'boolean', required: false },
      { name: 'requested_date', type: 'date', required: false },
      { name: 'jurisdiction_id', type: 'reference', target: 'Jurisdiction', required: false },
      { name: 'tags', type: 'array', required: false },
      { name: 'metadata', type: 'object', required: false },
    ],
    capabilities: [],
    lifecycle: {
      states: ['draft', 'submitted'],
      initial: 'draft',
      transitions: [{ from: 'draft', to: 'submitted' }],
    },
  };

  describe('Required Fields', () => {
    it('should reject missing required field', async () => {
      const result = await validator.validate(testManifest, {
        urgency: 'routine',
        // missing title
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('title');
      expect(result.errors[0].code).toBe('REQUIRED');
    });

    it('should reject null for required field', async () => {
      const result = await validator.validate(testManifest, {
        title: null,
        urgency: 'routine',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('REQUIRED');
    });

    it('should reject undefined for required field', async () => {
      const result = await validator.validate(testManifest, {
        title: undefined,
        urgency: 'routine',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('REQUIRED');
    });

    it('should accept all required fields present', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test Request',
        urgency: 'routine',
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should skip required check for partial updates', async () => {
      const result = await validator.validate(
        testManifest,
        {
          description: 'Updated description',
          // missing title and urgency, but it's a partial update
        },
        { requireAllRequired: false }
      );

      expect(result.valid).toBe(true);
    });

    it('should report all missing required fields', async () => {
      const result = await validator.validate(testManifest, {
        // missing both title and urgency
      });

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(2);
      const fields = result.errors.map((e) => e.field);
      expect(fields).toContain('title');
      expect(fields).toContain('urgency');
    });
  });

  describe('Enum Validation', () => {
    it('should reject invalid enum value', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'tweed', // invalid!
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('urgency');
      expect(result.errors[0].code).toBe('INVALID_ENUM');
      expect(result.errors[0].message).toContain('routine, urgent, immediate');
    });

    it('should accept valid enum value', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'immediate',
      });

      expect(result.valid).toBe(true);
    });

    it('should be case-sensitive for enum', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'ROUTINE', // wrong case
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_ENUM');
    });

    it('should include valid options in error details', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'super-urgent',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].details?.expected).toEqual(['routine', 'urgent', 'immediate']);
      expect(result.errors[0].details?.received).toBe('super-urgent');
    });
  });

  describe('Type Validation - Strings', () => {
    it('should reject number for string field', async () => {
      const result = await validator.validate(testManifest, {
        title: 12345, // should be string
        urgency: 'routine',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
      expect(result.errors[0].message).toContain('must be a string');
    });

    it('should reject boolean for string field', async () => {
      const result = await validator.validate(testManifest, {
        title: true,
        urgency: 'routine',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should accept valid string', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Valid Title',
        urgency: 'routine',
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Type Validation - Numbers', () => {
    it('should reject string for integer field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        estimated_cost: 'fifty thousand', // should be number
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('estimated_cost');
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should reject decimal for integer field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        quantity: 5.5, // should be integer
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('quantity');
      expect(result.errors[0].message).toContain('must be an integer');
    });

    it('should accept valid integer', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        quantity: 5,
        estimated_cost: 75000,
      });

      expect(result.valid).toBe(true);
    });

    it('should accept decimal for number field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        price: 99.99,
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Type Validation - Boolean', () => {
    it('should reject string for boolean field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        is_active: 'yes', // should be boolean
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should reject number for boolean field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        is_active: 1,
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should accept true and false', async () => {
      const result1 = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        is_active: true,
      });
      expect(result1.valid).toBe(true);

      const result2 = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        is_active: false,
      });
      expect(result2.valid).toBe(true);
    });
  });

  describe('Type Validation - Dates', () => {
    it('should reject invalid date string', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        requested_date: 'not-a-date',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('requested_date');
    });

    it('should accept valid ISO date', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        requested_date: '2025-01-22',
      });

      expect(result.valid).toBe(true);
    });

    it('should accept valid ISO datetime', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        requested_date: '2025-01-22T10:30:00Z',
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Type Validation - Arrays', () => {
    it('should reject non-array for array field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        tags: 'tag1,tag2', // should be array
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('tags');
      expect(result.errors[0].message).toContain('must be an array');
    });

    it('should accept valid array', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        tags: ['tag1', 'tag2'],
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Type Validation - Objects', () => {
    it('should reject array for object field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        metadata: ['not', 'an', 'object'],
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('metadata');
      expect(result.errors[0].message).toContain('must be an object');
    });

    it('should reject string for object field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        metadata: '{"json": "string"}',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should accept valid object', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        metadata: { key: 'value', nested: { data: true } },
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Unknown Fields', () => {
    it('should reject unknown fields in strict mode', async () => {
      const result = await validator.validate(
        testManifest,
        {
          title: 'Test',
          urgency: 'routine',
          made_up_field: 'something',
        },
        { allowUnknownFields: false }
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('made_up_field');
      expect(result.errors[0].code).toBe('UNKNOWN_FIELD');
    });

    it('should allow unknown fields when not strict', async () => {
      const result = await validator.validate(
        testManifest,
        {
          title: 'Test',
          urgency: 'routine',
          made_up_field: 'something',
        },
        { allowUnknownFields: true }
      );

      expect(result.valid).toBe(true);
    });

    it('should always allow system fields', async () => {
      const result = await validator.validate(
        testManifest,
        {
          title: 'Test',
          urgency: 'routine',
          id: 'some-uuid',
          sys_version: 1,
          sys_created_at: '2025-01-22',
        },
        { allowUnknownFields: false }
      );

      expect(result.valid).toBe(true);
    });
  });

  describe('Reference Validation', () => {
    it('should validate references exist', async () => {
      const validatorWithResolver = new SchemaValidator(
        async (entity, id) => id === 'valid-jurisdiction-id'
      );

      const result = await validatorWithResolver.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        jurisdiction_id: 'invalid-id',
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_REFERENCE');
      expect(result.errors[0].message).toContain('does not exist');
    });

    it('should accept valid references', async () => {
      const validatorWithResolver = new SchemaValidator(
        async (entity, id) => id === 'valid-jurisdiction-id'
      );

      const result = await validatorWithResolver.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        jurisdiction_id: 'valid-jurisdiction-id',
      });

      expect(result.valid).toBe(true);
    });

    it('should skip reference validation without resolver', async () => {
      // validator has no resolver
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        jurisdiction_id: 'any-id-works',
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Multiple Errors', () => {
    it('should collect all validation errors', async () => {
      const result = await validator.validate(testManifest, {
        // missing title (required)
        urgency: 'invalid', // invalid enum
        estimated_cost: 'expensive', // wrong type
        quantity: 3.14, // should be integer
      });

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(4);

      const fieldErrors = result.errors.map((e) => e.field);
      expect(fieldErrors).toContain('title');
      expect(fieldErrors).toContain('urgency');
      expect(fieldErrors).toContain('estimated_cost');
      expect(fieldErrors).toContain('quantity');
    });

    it('should include correct error codes for each error', async () => {
      const result = await validator.validate(testManifest, {
        // missing title
        urgency: 'bad',
        estimated_cost: 'not a number',
      });

      const errorsByField = new Map(result.errors.map((e) => [e.field, e]));
      expect(errorsByField.get('title')?.code).toBe('REQUIRED');
      expect(errorsByField.get('urgency')?.code).toBe('INVALID_ENUM');
      expect(errorsByField.get('estimated_cost')?.code).toBe('INVALID_TYPE');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty data object', async () => {
      const result = await validator.validate(testManifest, {});

      expect(result.valid).toBe(false);
      // Should report missing required fields
      expect(result.errors.length).toBe(2);
    });

    it('should handle manifest with no fields', async () => {
      const emptyManifest: EntityManifest = {
        entity: 'Empty',
        namespace: 'test',
        version: '1.0.0',
        fields: [],
        capabilities: [],
        lifecycle: { states: ['active'], initial: 'active', transitions: [] },
      };

      const result = await validator.validate(emptyManifest, { anything: 'goes' });
      expect(result.valid).toBe(true);
    });

    it('should handle optional fields with null values', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        description: null,
        estimated_cost: null,
      });

      expect(result.valid).toBe(true);
    });

    it('should validate empty string is valid for optional string field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        description: '',
      });

      expect(result.valid).toBe(true);
    });

    it('should validate zero is valid for integer field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        quantity: 0,
      });

      expect(result.valid).toBe(true);
    });
  });
});
