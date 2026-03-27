# Fix: Manifest Schema Validation

**Priority:** CRITICAL — This is the core thesis
**Estimate:** 1-2 days

---

## The Problem

The platform currently accepts ANY data, regardless of manifest schema:

```
User: "create a request with urgency of tweed"
Platform: ✅ Created (stored "tweed" in urgency field)
```

This breaks the fundamental promise: **structural governance makes non-compliance impossible.**

---

## Bugs Found

| Issue | Current Behavior | Required Behavior |
|-------|------------------|-------------------|
| Invalid enum | Accepts "tweed" for urgency | Reject with valid options |
| Missing required | AI fabricates data | Platform rejects, AI asks user |
| Wrong type | Accepts string for number | Reject with type error |
| Invalid reference | Accepts non-existent jurisdiction ID | Reject with "not found" |

---

## The Fix

Add a validation layer that runs BEFORE storage:

```
API Request
    ↓
Load Manifest
    ↓
┌─────────────────────────────────────────────────────────────┐
│  SchemaValidator.validate(manifest, data)                   │
│                                                             │
│  1. Required fields present?                                │
│  2. No unknown fields? (optional: strict mode)              │
│  3. Field types correct?                                    │
│  4. Enum values valid?                                      │
│  5. References exist?                                       │
│  6. Custom validation rules pass?                           │
│                                                             │
│  Returns: { valid: true } | { valid: false, errors: [...] } │
└─────────────────────────────────────────────────────────────┘
    ↓
Record Repository (storage)
```

---

## Task 1: Create SchemaValidator

**File:** `src/validation/SchemaValidator.ts`

```typescript
import { EntityManifest, FieldDefinition } from '../manifest/types';

export interface ValidationError {
  field: string;
  code: 'REQUIRED' | 'INVALID_TYPE' | 'INVALID_ENUM' | 'INVALID_REFERENCE' | 'UNKNOWN_FIELD';
  message: string;
  details?: {
    expected?: string | string[];
    received?: any;
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export class SchemaValidator {
  constructor(
    private referenceResolver?: (entity: string, id: string) => Promise<boolean>
  ) {}

  async validate(
    manifest: EntityManifest,
    data: Record<string, any>,
    options: {
      requireAllRequired?: boolean;  // true for create, false for partial update
      allowUnknownFields?: boolean;  // false for strict mode
    } = {}
  ): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const { requireAllRequired = true, allowUnknownFields = true } = options;

    // Build field lookup
    const fieldMap = new Map<string, FieldDefinition>();
    for (const field of manifest.fields) {
      fieldMap.set(field.name, field);
    }

    // Check required fields
    if (requireAllRequired) {
      for (const field of manifest.fields) {
        if (field.required && !(field.name in data)) {
          // Check if field has a default
          if (field.default === undefined) {
            errors.push({
              field: field.name,
              code: 'REQUIRED',
              message: `Field '${field.name}' is required`,
              details: { expected: field.type }
            });
          }
        }
      }
    }

    // Validate each provided field
    for (const [fieldName, value] of Object.entries(data)) {
      // Skip system fields
      if (fieldName.startsWith('sys_') || fieldName === 'id') {
        continue;
      }

      const fieldDef = fieldMap.get(fieldName);

      // Unknown field check
      if (!fieldDef) {
        if (!allowUnknownFields) {
          errors.push({
            field: fieldName,
            code: 'UNKNOWN_FIELD',
            message: `Unknown field '${fieldName}' is not defined in manifest`,
            details: { received: value }
          });
        }
        continue;
      }

      // Null/undefined check (skip further validation if null and not required)
      if (value === null || value === undefined) {
        if (fieldDef.required) {
          errors.push({
            field: fieldName,
            code: 'REQUIRED',
            message: `Field '${fieldName}' cannot be null`,
          });
        }
        continue;
      }

      // Type validation
      const typeError = this.validateType(fieldName, value, fieldDef);
      if (typeError) {
        errors.push(typeError);
        continue; // Skip further validation if type is wrong
      }

      // Enum validation
      if (fieldDef.type === 'enum' && fieldDef.values) {
        if (!fieldDef.values.includes(value)) {
          errors.push({
            field: fieldName,
            code: 'INVALID_ENUM',
            message: `Invalid value '${value}' for field '${fieldName}'. Must be one of: ${fieldDef.values.join(', ')}`,
            details: {
              expected: fieldDef.values,
              received: value
            }
          });
        }
      }

      // Reference validation
      if (fieldDef.type === 'reference' && fieldDef.references && this.referenceResolver) {
        const exists = await this.referenceResolver(fieldDef.references, value);
        if (!exists) {
          errors.push({
            field: fieldName,
            code: 'INVALID_REFERENCE',
            message: `Referenced ${fieldDef.references} '${value}' does not exist`,
            details: {
              expected: `Valid ${fieldDef.references} ID`,
              received: value
            }
          });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  private validateType(fieldName: string, value: any, field: FieldDefinition): ValidationError | null {
    const actualType = typeof value;

    switch (field.type) {
      case 'string':
      case 'text':
      case 'enum':
      case 'reference':
        if (actualType !== 'string') {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a string, got ${actualType}`,
            details: { expected: 'string', received: actualType }
          };
        }
        break;

      case 'number':
      case 'integer':
      case 'currency':
        if (actualType !== 'number') {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a number, got ${actualType}`,
            details: { expected: 'number', received: actualType }
          };
        }
        if (field.type === 'integer' && !Number.isInteger(value)) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be an integer, got decimal`,
            details: { expected: 'integer', received: value }
          };
        }
        break;

      case 'boolean':
        if (actualType !== 'boolean') {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a boolean, got ${actualType}`,
            details: { expected: 'boolean', received: actualType }
          };
        }
        break;

      case 'date':
      case 'datetime':
        if (actualType !== 'string' || isNaN(Date.parse(value))) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a valid date string`,
            details: { expected: 'ISO date string', received: value }
          };
        }
        break;

      case 'array':
        if (!Array.isArray(value)) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be an array, got ${actualType}`,
            details: { expected: 'array', received: actualType }
          };
        }
        break;

      case 'object':
      case 'json':
        if (actualType !== 'object' || Array.isArray(value)) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be an object, got ${actualType}`,
            details: { expected: 'object', received: actualType }
          };
        }
        break;
    }

    return null;
  }
}
```

---

## Task 2: Integrate into Record Repository

**Update:** `src/record/RecordRepository.ts`

```typescript
import { SchemaValidator, ValidationResult } from '../validation/SchemaValidator';

export class RecordRepository {
  private validator: SchemaValidator;

  constructor(
    private db: TenantAwareDb,
    private manifestLoader: CachedManifestLoader
  ) {
    this.validator = new SchemaValidator(
      // Reference resolver
      async (entity, id) => {
        const record = await this.findById(entity, id);
        return record !== null;
      }
    );
  }

  async create(entity: string, data: Record<string, any>): Promise<RecordData> {
    // Load manifest
    const manifest = await this.manifestLoader.load(entity);
    if (!manifest) {
      throw new ValidationError(`Unknown entity: ${entity}`);
    }

    // Validate against schema
    const validation = await this.validator.validate(manifest, data, {
      requireAllRequired: true,
      allowUnknownFields: false
    });

    if (!validation.valid) {
      throw new SchemaValidationError(validation.errors);
    }

    // ... existing create logic
  }

  async update(entity: string, id: string, changes: Record<string, any>, options = {}): Promise<RecordData> {
    const manifest = await this.manifestLoader.load(entity);

    // Validate changes (partial - don't require all required fields)
    const validation = await this.validator.validate(manifest, changes, {
      requireAllRequired: false,  // Partial update
      allowUnknownFields: false
    });

    if (!validation.valid) {
      throw new SchemaValidationError(validation.errors);
    }

    // ... existing update logic
  }
}
```

---

## Task 3: Create SchemaValidationError

**File:** `src/errors/SchemaValidationError.ts`

```typescript
import { ValidationError } from '../validation/SchemaValidator';

export class SchemaValidationError extends Error {
  readonly code = 'SCHEMA_VALIDATION_ERROR';
  
  constructor(public readonly errors: ValidationError[]) {
    const summary = errors.map(e => `${e.field}: ${e.message}`).join('; ');
    super(`Schema validation failed: ${summary}`);
    this.name = 'SchemaValidationError';
  }

  toApiError() {
    return {
      code: this.code,
      message: 'Schema validation failed',
      details: {
        errors: this.errors.map(e => ({
          field: e.field,
          code: e.code,
          message: e.message,
          expected: e.details?.expected,
          received: e.details?.received
        }))
      }
    };
  }
}
```

---

## Task 4: Update Error Handler

**Update:** `src/api/middleware/errorHandler.ts`

```typescript
import { SchemaValidationError } from '../../errors/SchemaValidationError';

// In errorHandler function, add:
if (err instanceof SchemaValidationError) {
  status = 400;
  response.error = err.toApiError();
}
```

---

## Task 5: Write Thorough Tests

**File:** `tests/validation/SchemaValidator.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { SchemaValidator } from '../../src/validation/SchemaValidator';

describe('SchemaValidator', () => {
  const validator = new SchemaValidator();

  const testManifest = {
    entity: 'ResourceRequest',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'description', type: 'text', required: false },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'], required: true },
      { name: 'estimated_cost', type: 'currency', required: false },
      { name: 'quantity', type: 'integer', required: false },
      { name: 'is_active', type: 'boolean', required: false },
      { name: 'requested_date', type: 'date', required: false },
      { name: 'jurisdiction_id', type: 'reference', references: 'Jurisdiction', required: false },
    ]
  } as any;

  describe('Required Fields', () => {
    it('should reject missing required field', async () => {
      const result = await validator.validate(testManifest, {
        urgency: 'routine'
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
        urgency: 'routine'
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('REQUIRED');
    });

    it('should accept all required fields present', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test Request',
        urgency: 'routine'
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should skip required check for partial updates', async () => {
      const result = await validator.validate(testManifest, {
        description: 'Updated description'
        // missing title and urgency, but it's a partial update
      }, { requireAllRequired: false });

      expect(result.valid).toBe(true);
    });
  });

  describe('Enum Validation', () => {
    it('should reject invalid enum value', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'tweed'  // invalid!
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('urgency');
      expect(result.errors[0].code).toBe('INVALID_ENUM');
      expect(result.errors[0].message).toContain('routine, urgent, immediate');
    });

    it('should accept valid enum value', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'immediate'
      });

      expect(result.valid).toBe(true);
    });

    it('should be case-sensitive for enum', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'ROUTINE'  // wrong case
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_ENUM');
    });
  });

  describe('Type Validation', () => {
    it('should reject number for string field', async () => {
      const result = await validator.validate(testManifest, {
        title: 12345,  // should be string
        urgency: 'routine'
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
      expect(result.errors[0].message).toContain('must be a string');
    });

    it('should reject string for number field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        estimated_cost: 'fifty thousand'  // should be number
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('estimated_cost');
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should reject decimal for integer field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        quantity: 5.5  // should be integer
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('quantity');
      expect(result.errors[0].message).toContain('must be an integer');
    });

    it('should accept valid integer', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        quantity: 5
      });

      expect(result.valid).toBe(true);
    });

    it('should reject string for boolean field', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        is_active: 'yes'  // should be boolean
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_TYPE');
    });

    it('should validate date strings', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        requested_date: 'not-a-date'
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('requested_date');
    });

    it('should accept valid ISO date', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        requested_date: '2025-01-22'
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Unknown Fields', () => {
    it('should reject unknown fields in strict mode', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        made_up_field: 'something'
      }, { allowUnknownFields: false });

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('made_up_field');
      expect(result.errors[0].code).toBe('UNKNOWN_FIELD');
    });

    it('should allow unknown fields when not strict', async () => {
      const result = await validator.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        made_up_field: 'something'
      }, { allowUnknownFields: true });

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
        jurisdiction_id: 'invalid-id'
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_REFERENCE');
    });

    it('should accept valid references', async () => {
      const validatorWithResolver = new SchemaValidator(
        async (entity, id) => id === 'valid-jurisdiction-id'
      );

      const result = await validatorWithResolver.validate(testManifest, {
        title: 'Test',
        urgency: 'routine',
        jurisdiction_id: 'valid-jurisdiction-id'
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('Multiple Errors', () => {
    it('should collect all validation errors', async () => {
      const result = await validator.validate(testManifest, {
        // missing title (required)
        urgency: 'invalid',  // invalid enum
        estimated_cost: 'expensive',  // wrong type
        quantity: 3.14  // should be integer
      });

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(4);
      
      const fieldErrors = result.errors.map(e => e.field);
      expect(fieldErrors).toContain('title');
      expect(fieldErrors).toContain('urgency');
      expect(fieldErrors).toContain('estimated_cost');
      expect(fieldErrors).toContain('quantity');
    });
  });
});
```

---

## Task 6: Update Agent to Handle Validation Errors Gracefully

The AI should NOT fabricate data. When it encounters a validation error, it should ask the user.

**Update Agent System Prompt:**

```typescript
const SYSTEM_PROMPT = `...

CRITICAL RULES:
1. NEVER fabricate or assume data the user didn't provide
2. If a field is required and the user didn't specify it, ASK - don't make it up
3. When you get a validation error, explain it clearly and ask for the correct value
4. Always show the user what values are valid for enum fields

Example of WRONG behavior:
  User: "create a request"
  AI: *creates with title "New Resource Request"*  ← WRONG - user didn't specify title

Example of CORRECT behavior:
  User: "create a request"
  AI: "I'd be happy to create a resource request. What title would you like for it? Also, what urgency level: routine, urgent, or immediate?"
...`;
```

---

## Success Criteria

### Tests Pass
- [ ] All existing tests still pass
- [ ] SchemaValidator tests pass (20+ tests covering all cases)
- [ ] Integration tests verify API rejects invalid data

### Validation Works
- [ ] Missing required field → 400 error with field name
- [ ] Invalid enum value → 400 error with valid options
- [ ] Wrong type → 400 error with expected type
- [ ] Invalid reference → 400 error with "not found"
- [ ] Unknown field (strict mode) → 400 error

### AI Behavior Fixed
- [ ] AI asks for required fields instead of fabricating
- [ ] AI explains validation errors clearly
- [ ] AI shows valid enum options when relevant

---

## Error Response Format

After this fix, invalid requests return clear, actionable errors:

```json
{
  "error": {
    "code": "SCHEMA_VALIDATION_ERROR",
    "message": "Schema validation failed",
    "details": {
      "errors": [
        {
          "field": "urgency",
          "code": "INVALID_ENUM",
          "message": "Invalid value 'tweed' for field 'urgency'. Must be one of: routine, urgent, immediate",
          "expected": ["routine", "urgent", "immediate"],
          "received": "tweed"
        }
      ]
    }
  }
}
```

The AI can then say: *"I couldn't create that request - 'tweed' isn't a valid urgency level. Would you like routine, urgent, or immediate?"*

---

## This is the Thesis

After this fix:
- Platform **enforces** constraints (not AI prompts)
- Invalid data is **impossible** to store
- Errors are **transparent** and **actionable**
- AI operates within boundaries it **cannot bypass**

---

*Schema Validation Fix - Created January 22, 2025*
