import type { MockDataTemplate, TemplateParameter } from './types.js';

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export class TemplateValidator {
  validate(template: MockDataTemplate): ValidationResult {
    const errors: string[] = [];

    // Required fields
    if (!template.name) {
      errors.push('name is required');
    } else if (!/^[a-z][a-z0-9-]*$/.test(template.name)) {
      errors.push('Template name must be lowercase with hyphens only');
    }

    if (!template.description) {
      errors.push('description is required');
    }

    if (!template.entities || Object.keys(template.entities).length === 0) {
      errors.push('entities is required');
    }

    // Validate parameters
    if (template.parameters) {
      const paramErrors = this.validateParameters(template.parameters);
      errors.push(...paramErrors);
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  private validateParameters(parameters: Record<string, TemplateParameter>): string[] {
    const errors: string[] = [];
    const validTypes = ['string', 'number', 'integer', 'boolean', 'date', 'datetime', 'enum'];

    for (const [name, param] of Object.entries(parameters)) {
      if (!validTypes.includes(param.type)) {
        errors.push(`Invalid parameter type for '${name}': ${param.type}`);
      }

      if (param.type === 'enum' && (!param.values || param.values.length === 0)) {
        errors.push(`Enum parameter '${name}' must have values array`);
      }
    }

    return errors;
  }
}
