import { z } from 'zod';
import type { FieldDefinition, ValidationRule } from './manifest.js';
import type { CapabilityContract, RequiredField } from './capability.js';

// Severity levels for validation issues
export const ValidationSeverity = z.enum(['error', 'warning', 'info']);
export type ValidationSeverity = z.infer<typeof ValidationSeverity>;

// Single validation issue
export interface ValidationIssue {
  severity: ValidationSeverity;
  code: string;
  message: string;
  field?: string;
  capability?: string;
  path?: string[];
}

// Result of validating something
export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

// Create a validation issue
export function createIssue(
  severity: ValidationSeverity,
  code: string,
  message: string,
  options?: {
    field?: string;
    capability?: string;
    path?: string[];
  }
): ValidationIssue {
  return {
    severity,
    code,
    message,
    ...options,
  };
}

// Combine multiple validation results
export function combineResults(...results: ValidationResult[]): ValidationResult {
  const issues = results.flatMap((r) => r.issues);
  return {
    valid: issues.every((i) => i.severity !== 'error'),
    issues,
  };
}

// Validation context for record operations
export interface RecordValidationContext {
  entityName: string;
  namespace: string;
  fields: FieldDefinition[];
  validationRules: ValidationRule[];
  capabilityContracts: CapabilityContract[];
}

// Validate a record against field definitions
export function validateRecordFields(
  record: Record<string, unknown>,
  fields: FieldDefinition[]
): ValidationResult {
  const issues: ValidationIssue[] = [];

  for (const field of fields) {
    const value = record[field.name];

    // Check required fields
    if (field.required && (value === undefined || value === null)) {
      issues.push(
        createIssue('error', 'REQUIRED_FIELD', `Field '${field.name}' is required`, {
          field: field.name,
        })
      );
      continue;
    }

    // Skip validation if field is not present and not required
    if (value === undefined || value === null) {
      continue;
    }

    // Type validation
    const typeIssue = validateFieldType(field.name, value, field.type, field);
    if (typeIssue) {
      issues.push(typeIssue);
    }
  }

  return {
    valid: issues.every((i) => i.severity !== 'error'),
    issues,
  };
}

// Validate a value against a field type
function validateFieldType(
  fieldName: string,
  value: unknown,
  type: string,
  field: FieldDefinition
): ValidationIssue | null {
  switch (type) {
    case 'string':
      if (typeof value !== 'string') {
        return createIssue(
          'error',
          'INVALID_TYPE',
          `Field '${fieldName}' must be a string`,
          { field: fieldName }
        );
      }
      break;

    case 'integer':
      if (typeof value !== 'number' || !Number.isInteger(value)) {
        return createIssue(
          'error',
          'INVALID_TYPE',
          `Field '${fieldName}' must be an integer`,
          { field: fieldName }
        );
      }
      break;

    case 'boolean':
      if (typeof value !== 'boolean') {
        return createIssue(
          'error',
          'INVALID_TYPE',
          `Field '${fieldName}' must be a boolean`,
          { field: fieldName }
        );
      }
      break;

    case 'enum':
      if (field.values && !field.values.includes(value as string)) {
        return createIssue(
          'error',
          'INVALID_ENUM_VALUE',
          `Field '${fieldName}' must be one of: ${field.values.join(', ')}`,
          { field: fieldName }
        );
      }
      break;

    case 'timestamp':
      if (!(value instanceof Date) && typeof value !== 'string') {
        return createIssue(
          'error',
          'INVALID_TYPE',
          `Field '${fieldName}' must be a timestamp`,
          { field: fieldName }
        );
      }
      break;

    case 'reference':
    case 'user_reference':
      if (typeof value !== 'string') {
        return createIssue(
          'error',
          'INVALID_TYPE',
          `Field '${fieldName}' must be a reference (string UUID)`,
          { field: fieldName }
        );
      }
      break;
  }

  return null;
}

// Validate that a manifest's capabilities have their required fields
export function validateCapabilityRequirements(
  manifestFields: FieldDefinition[],
  capabilityContract: CapabilityContract
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const fieldNames = new Set(manifestFields.map((f) => f.name));

  for (const required of capabilityContract.requires.fields) {
    if (!required.optional && !fieldNames.has(required.name)) {
      issues.push(
        createIssue(
          'error',
          'MISSING_REQUIRED_FIELD',
          `Capability '${capabilityContract.name}' requires field '${required.name}'`,
          {
            capability: capabilityContract.name,
            field: required.name,
          }
        )
      );
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
