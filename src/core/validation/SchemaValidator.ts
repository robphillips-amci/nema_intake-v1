/**
 * Schema Validator
 *
 * Validates record data against entity manifest schemas.
 * This is the core of structural governance - invalid data cannot be stored.
 */

import type { EntityManifest, FieldDefinition } from '../schema/manifest.js';

export interface ValidationError {
  field: string;
  code: 'REQUIRED' | 'INVALID_TYPE' | 'INVALID_ENUM' | 'INVALID_REFERENCE' | 'UNKNOWN_FIELD';
  message: string;
  details?: {
    expected?: string | string[];
    received?: unknown;
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationOptions {
  /** True for create, false for partial update */
  requireAllRequired?: boolean;
  /** False for strict mode that rejects unknown fields */
  allowUnknownFields?: boolean;
}

/**
 * Reference resolver function type.
 * Returns true if the referenced entity/id exists.
 */
export type ReferenceResolver = (entity: string, id: string) => Promise<boolean>;

/**
 * Schema validator that enforces manifest field definitions.
 */
export class SchemaValidator {
  constructor(private referenceResolver?: ReferenceResolver) {}

  /**
   * Validate data against a manifest schema.
   */
  async validate(
    manifest: EntityManifest,
    data: Record<string, unknown>,
    options: ValidationOptions = {}
  ): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const { requireAllRequired = true, allowUnknownFields = true } = options;

    // Build field lookup
    const fieldMap = new Map<string, FieldDefinition>();
    for (const field of manifest.fields || []) {
      fieldMap.set(field.name, field);
    }

    // Check required fields
    if (requireAllRequired) {
      for (const field of manifest.fields || []) {
        if (field.required && !(field.name in data)) {
          // Check if field has a default
          if (field.default === undefined) {
            errors.push({
              field: field.name,
              code: 'REQUIRED',
              message: `Field '${field.name}' is required`,
              details: { expected: field.type },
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
            details: { received: value },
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
        if (!fieldDef.values.includes(value as string)) {
          errors.push({
            field: fieldName,
            code: 'INVALID_ENUM',
            message: `Invalid value '${value}' for field '${fieldName}'. Must be one of: ${fieldDef.values.join(', ')}`,
            details: {
              expected: fieldDef.values,
              received: value,
            },
          });
        }
      }

      // Reference validation
      if (
        (fieldDef.type === 'reference' || fieldDef.type === 'user_reference') &&
        fieldDef.target &&
        this.referenceResolver
      ) {
        const exists = await this.referenceResolver(fieldDef.target, value as string);
        if (!exists) {
          errors.push({
            field: fieldName,
            code: 'INVALID_REFERENCE',
            message: `Referenced ${fieldDef.target} '${value}' does not exist`,
            details: {
              expected: `Valid ${fieldDef.target} ID`,
              received: value,
            },
          });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate a single field's type.
   */
  private validateType(
    fieldName: string,
    value: unknown,
    field: FieldDefinition
  ): ValidationError | null {
    const actualType = typeof value;

    switch (field.type) {
      case 'string':
      case 'text':
      case 'enum':
      case 'reference':
      case 'user_reference':
        if (actualType !== 'string') {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a string, got ${actualType}`,
            details: { expected: 'string', received: actualType },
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
            details: { expected: 'number', received: actualType },
          };
        }
        if (field.type === 'integer' && !Number.isInteger(value)) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be an integer, got decimal`,
            details: { expected: 'integer', received: value },
          };
        }
        break;

      case 'boolean':
        if (actualType !== 'boolean') {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a boolean, got ${actualType}`,
            details: { expected: 'boolean', received: actualType },
          };
        }
        break;

      case 'date':
      case 'datetime':
      case 'timestamp':
        if (actualType !== 'string' || isNaN(Date.parse(value as string))) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be a valid date string`,
            details: { expected: 'ISO date string', received: value },
          };
        }
        break;

      case 'array':
        if (!Array.isArray(value)) {
          return {
            field: fieldName,
            code: 'INVALID_TYPE',
            message: `Field '${fieldName}' must be an array, got ${actualType}`,
            details: { expected: 'array', received: actualType },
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
            details: { expected: 'object', received: actualType },
          };
        }
        break;
    }

    return null;
  }
}
